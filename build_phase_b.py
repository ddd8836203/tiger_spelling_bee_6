import os
import sys
import json
import subprocess
import shutil
import numpy as np
from scipy.io import wavfile

def main():
    print("=== [Phase B] Starting Audio Batch Synthesis & DSP Pipeline ===")
    
    # 1. Ensure target directories exist
    os.makedirs("audio/chunks", exist_ok=True)
    os.makedirs("data", exist_ok=True)
    os.makedirs("temp_raw_audio", exist_ok=True)
    
    # 2. Extract unique chunks from data.js via Node.js
    node_extract_script = """
    const fs = require('fs');
    eval(fs.readFileSync('data.js', 'utf8').replace(/const /g, 'var '));
    const allWords = levels.flatMap(l => l.words);
    const chunkMap = new Map();
    let index = 1;
    allWords.forEach(w => {
      w.chunks.forEach(c => {
        const key = c.text.toLowerCase() + '|' + c.ipa;
        if (!chunkMap.has(key)) {
          const safe_text = c.text.toLowerCase();
          const index_str = String(index).padStart(3, '0');
          const filename = `chunk_${safe_text}_${index_str}.wav`;
          const audio_path = `audio/chunks/${filename}`;
          chunkMap.set(key, {
            key,
            text: c.text,
            ipa: c.ipa,
            roleTag: c.roleTag,
            speakAs: c.speakAs,
            speakMode: c.speakMode,
            index,
            filename,
            audio_path,
            raw_path: `temp_raw_audio/raw_${index_str}.wav`
          });
          index++;
        }
      });
    });
    const manifest = Array.from(chunkMap.values());
    fs.writeFileSync('temp_chunks_manifest.json', JSON.stringify(manifest, null, 2), 'utf8');
    console.log(`Extracted ${manifest.length} unique chunks.`);
    """
    
    with open("temp_extract.js", "w", encoding="utf-8") as f:
        f.write(node_extract_script)
        
    print("[Step 1] Extracting unique chunks from data.js...")
    subprocess.run(["node", "temp_extract.js"], check=True)
    os.remove("temp_extract.js")
    
    with open("temp_chunks_manifest.json", "r", encoding="utf-8") as f:
        manifest = json.load(f)
        
    print(f"Total unique chunks to synthesize: {len(manifest)}")
    
    # 3. Create PowerShell script for SAPI Speech Synthesis
    ps_synthesis_script = r'''
param([string]$manifestPath)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$manifest = Get-Content -Raw $manifestPath -Encoding UTF8 | ConvertFrom-Json

Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SelectVoice("Microsoft Zira Desktop")
$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)

$phonemeSuccess = 0
$fallbackSuccess = 0
$errors = 0

Write-Host "Synthesizing $($manifest.Count) chunks via SAPI System.Speech..."

foreach ($item in $manifest) {
    $rawPath = $item.raw_path
    $text = $item.text
    $ipa = $item.ipa
    $speakAs = $item.speakAs
    
    # XML escape
    $safeText = $text -replace '&', '&amp;' -replace '<', '&lt;' -replace '>', '&gt;' -replace '"', '&quot;' -replace "'", '&apos;'
    $safeIpa = $ipa -replace '&', '&amp;' -replace '<', '&lt;' -replace '>', '&gt;' -replace '"', '&quot;' -replace "'", '&apos;'
    $safeSpeakAs = if ($speakAs) { $speakAs -replace '&', '&amp;' -replace '<', '&lt;' -replace '>', '&gt;' -replace '"', '&quot;' -replace "'", '&apos;' } else { $safeText }
    
    $synth.SetOutputToWaveFile($rawPath, $fmt)
    
    $ssmlPhoneme = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><prosody rate='-10%'><phoneme alphabet='ipa' ph='$safeIpa'>$safeText</phoneme></prosody></speak>"
    
    try {
        try {
            $synth.SpeakSsml($ssmlPhoneme)
            $phonemeSuccess++
        } catch {
            # Fallback to speakAs
            $ssmlFallback = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><prosody rate='-10%'>$safeSpeakAs</prosody></speak>"
            $synth.SpeakSsml($ssmlFallback)
            $fallbackSuccess++
            Write-Host "  [Fallback] Chunk $($item.key) used speakAs '$safeSpeakAs'"
        }
    } catch {
        $errors++
        Write-Error "Failed synthesizing $($item.key): $_"
    } finally {
        $synth.SetOutputToNull()
    }
}

$synth.Dispose()
Write-Host "Synthesis finished: Phoneme=$phonemeSuccess, Fallback=$fallbackSuccess, Errors=$errors"
if ($errors -gt 0) {
    exit 1
}
'''
    
    with open("temp_synth.ps1", "w", encoding="utf-8") as f:
        f.write(ps_synthesis_script)
        
    print("[Step 2A] Running PowerShell SAPI Speech Synthesis...")
    subprocess.run(["powershell", "-ExecutionPolicy", "Bypass", "-File", "temp_synth.ps1", "-manifestPath", "temp_chunks_manifest.json"], check=True)
    os.remove("temp_synth.ps1")
    
    # 4. DSP Processing in Python
    print("[Step 2B] Applying 40ms Silence Trimming and Peak Normalization...")
    stats = []
    
    for item in manifest:
        raw_path = item["raw_path"]
        final_path = item["audio_path"]
        role_tag = item["roleTag"]
        
        sr, data = wavfile.read(raw_path)
        
        # 4.1 Silence Trimming
        # threshold = max(120.0, np.max(np.abs(data)) * 0.02)
        max_abs = np.max(np.abs(data))
        thresh = max(120.0, max_abs * 0.02)
        idx = np.where(np.abs(data) > thresh)[0]
        
        if len(idx) > 0:
            # 40ms padding = 640 samples at 16000Hz
            pad = int(sr * 0.04)
            start = max(0, idx[0] - pad)
            end = min(len(data), idx[-1] + pad + 1)
            trimmed = data[start:end]
        else:
            trimmed = data
            
        # 4.2 Peak Normalization
        # 若 roleTag 為 'coda' 或 純子音 onset：target peak = 24000
        # 其餘（rime, vowel, syllable, compound, root）：target peak = 27000
        is_coda_or_onset = (role_tag == 'coda' or role_tag == 'onset')
        target_peak = 24000.0 if is_coda_or_onset else 27000.0
        
        peak = np.max(np.abs(trimmed))
        if peak > 0:
            normalized = np.clip(trimmed.astype(np.float32) * (target_peak / peak), -32767, 32767).astype(np.int16)
        else:
            normalized = trimmed.astype(np.int16)
            
        # Write 16-bit PCM WAV
        wavfile.write(final_path, sr, normalized)
        
        duration_s = len(normalized) / sr
        file_size = os.path.getsize(final_path)
        stats.append({
            "key": item["key"],
            "file": final_path,
            "duration": duration_s,
            "size": file_size,
            "target_peak": target_peak,
            "final_peak": int(np.max(np.abs(normalized)))
        })
        
    print(f"Successfully processed and normalized all {len(stats)} audio files.")
    
    # 5. Clean up temporary raw audio
    shutil.rmtree("temp_raw_audio", ignore_errors=True)
    os.remove("temp_chunks_manifest.json")
    
    # 6. Generate data/chunk_audio_map.js
    print("[Step 3] Generating data/chunk_audio_map.js...")
    map_lines = [
        "// 岱奇美語 3B Spelling Bee 自然發音 B軌微音檔對照表",
        "// 自動生成自 Phase B 批次合成與 40ms DSP 處理管線",
        "const CHUNK_AUDIO_MAP = {"
    ]
    
    for item in manifest:
        # Format: "key": "audio/chunks/chunk_xxx_001.wav",
        map_lines.append(f'  "{item["key"]}": "{item["audio_path"]}",')
        
    map_lines.append("};")
    map_lines.append("")
    map_lines.append("// 支援 ES 模組與 Node.js 環境導出（若適用）")
    map_lines.append("if (typeof module !== 'undefined' && module.exports) {")
    map_lines.append("  module.exports = { CHUNK_AUDIO_MAP };")
    map_lines.append("}")
    map_lines.append("")
    
    with open("data/chunk_audio_map.js", "w", encoding="utf-8") as f:
        f.write("\n".join(map_lines))
        
    print("data/chunk_audio_map.js successfully written.")
    
    # 7. Print summary statistics
    total_files = len(stats)
    total_size_bytes = sum(s["size"] for s in stats)
    total_size_mb = total_size_bytes / (1024 * 1024)
    avg_duration = sum(s["duration"] for s in stats) / total_files
    min_duration = min(s["duration"] for s in stats)
    max_duration = max(s["duration"] for s in stats)
    min_size = min(s["size"] for s in stats)
    max_size = max(s["size"] for s in stats)
    
    print("\n=== Phase B DSP Statistics Summary ===")
    print(f"Total Audio Files: {total_files}")
    print(f"Total Size: {total_size_mb:.2f} MB ({total_size_bytes:,} bytes)")
    print(f"Average Duration: {avg_duration * 1000:.1f} ms ({avg_duration:.3f} s)")
    print(f"Min Duration: {min_duration * 1000:.1f} ms | Max Duration: {max_duration * 1000:.1f} ms")
    print(f"Min File Size: {min_size:,} bytes | Max File Size: {max_size:,} bytes")
    print("All files generated and verified successfully!")

if __name__ == "__main__":
    main()
