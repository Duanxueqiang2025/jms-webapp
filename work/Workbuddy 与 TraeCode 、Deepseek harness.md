# Workbuddy 与 TraeCode 、Deepseek harness协作

Session file:

```text
C:\Users\Admin\.dsh\sessions\--C-Users-Admin-Documents-deepseek-harness-default-workspace--\session-eae68d79-5448-4363-bde8-134d9a2645cf\session.v4.jsonl.zstd
```

> 我本地的计算机电脑以安装【workbuddy】和【TraeCode CN】，你们能否一起工作？

<details><summary>20 previous messages</summary>

**Tool: `pwsh`**

```json
{
  "description": "Scan installed programs for WorkBuddy and Trae",
  "command": "$ErrorActionPreference='SilentlyContinue'\n$keys = @(\n 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*',\n 'HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*',\n 'HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*'\n)\nGet-ItemProperty $keys | Where-Object { $_.DisplayName -match 'workbuddy|work buddy|trae|bytedance|字节' } |\n  Select-Object DisplayName, DisplayVersion, InstallLocation, Publisher | Format-List"
}
```

**Result**

```


DisplayName     : WorkBuddy 5.11.3
DisplayVersion  : 5.11.3
InstallLocation : 
Publisher       : Tencent Technology (Shenzhen) Company Limited

DisplayName     : TRAE CN (User)
DisplayVersion  : 3.4.18
InstallLocation : D:\Program Files\Trae CN\
Publisher       : Beijing Yinli Catapult Technology Co., Ltd.



```

**Tool: `pwsh`**

```json
{
  "description": "List running processes matching buddy or Trae",
  "command": "Get-Process | Where-Object { $_.ProcessName -match 'buddy|trae' } | Select-Object ProcessName, Id, Path | Format-Table -AutoSize"
}
```

**Result**

```

ProcessName    Id Path                                
-----------    -- ----                                
Trae CN      4164 D:\Program Files\Trae CN\Trae CN.exe
Trae CN      4840 D:\Program Files\Trae CN\Trae CN.exe
Trae CN      6672 D:\Program Files\Trae CN\Trae CN.exe
Trae CN     15428 D:\Program Files\Trae CN\Trae CN.exe


```

**Tool: `pwsh`**

```json
{
  "command": "$ErrorActionPreference='SilentlyContinue'\n$keys = @(\n 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*',\n 'HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*',\n 'HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*'\n)\nGet-ItemProperty $keys | Where-Object { $_.DisplayName -match 'workbuddy' } |\n  Select-Object DisplayName, InstallLocation, DisplayIcon, UninstallString, QuietUninstallString | Format-List\nWrite-Output '--- start menu ---'\nGet-ChildItem \"$env:APPDATA\\Microsoft\\Windows\\Start Menu\\Programs\",\"C:\\ProgramData\\Microsoft\\Windows\\Start Menu\\Programs\" -Recurse -Include *.lnk |\n  Where-Object { $_.Name -match 'buddy|trae' } | Select-Object FullName | Format-Table -AutoSize"
}
```

**Result (error)**

```
Error: invalid arguments: missing required property "description"
```

**Tool: `pwsh`**

```json
{
  "command": "$ErrorActionPreference='SilentlyContinue'\nWrite-Output '--- Trae bin ---'\nGet-ChildItem 'D:\\Program Files\\Trae CN\\bin' | Select-Object Name, Length | Format-Table -AutoSize\nWrite-Output '--- Trae root ---'\nGet-ChildItem 'D:\\Program Files\\Trae CN' | Select-Object Mode, Name | Format-Table -AutoSize\nWrite-Output '--- Trae user dir ---'\nGet-ChildItem \"$env:APPDATA\\Trae CN\" | Select-Object Mode, Name | Format-Table -AutoSize"
}
```

**Result (error)**

```
Error: invalid arguments: missing required property "description"
```

**Tool: `pwsh`**

```json
{
  "description": "Locate WorkBuddy install path and shortcuts",
  "command": "$ErrorActionPreference='SilentlyContinue'\n$keys = @(\n 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*',\n 'HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*',\n 'HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*'\n)\nGet-ItemProperty $keys | Where-Object { $_.DisplayName -match 'workbuddy' } |\n  Select-Object DisplayName, InstallLocation, DisplayIcon, UninstallString | Format-List\nWrite-Output '--- start menu ---'\nGet-ChildItem \"$env:APPDATA\\Microsoft\\Windows\\Start Menu\\Programs\",\"C:\\ProgramData\\Microsoft\\Windows\\Start Menu\\Programs\" -Recurse -Include *.lnk |\n  Where-Object { $_.Name -match 'buddy|trae' } | Select-Object FullName | Format-Table -AutoSize"
}
```

**Result**

```


DisplayName     : WorkBuddy 5.11.3
InstallLocation : 
DisplayIcon     : D:\Program Files\WorkBuddy\WorkBuddy.exe,0
UninstallString : "D:\Program Files\WorkBuddy\Uninstall WorkBuddy.exe" /allusers



--- start menu ---

FullName                                                                                        
--------                                                                                        
C:\Users\Admin\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\TraeCode CN\TRAE CN.lnk    
C:\Users\Admin\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\TraeCode CN\TraeCode CN.lnk
C:\ProgramData\Microsoft\Windows\Start Menu\Programs\WorkBuddy.lnk                              


```

**Tool: `pwsh`**

```json
{
  "description": "Inspect Trae CN install and user directories",
  "command": "$ErrorActionPreference='SilentlyContinue'\nWrite-Output '--- Trae bin ---'\nGet-ChildItem 'D:\\Program Files\\Trae CN\\bin' | Select-Object Name, Length | Format-Table -AutoSize\nWrite-Output '--- Trae root ---'\nGet-ChildItem 'D:\\Program Files\\Trae CN' | Select-Object Mode, Name | Format-Table -AutoSize\nWrite-Output '--- Trae user dir ---'\nGet-ChildItem \"$env:APPDATA\\Trae CN\" | Select-Object Mode, Name | Format-Table -AutoSize"
}
```

**Result**

```
--- Trae bin ---

Name        Length
----        ------
trae-cn       2008
trae-cn.cmd    181


--- Trae root ---

Mode   Name                              
----   ----                              
d----- aha_doctor                        
d----- bin                               
d----- locales                           
d----- node_modules                      
d----- resources                         
d----- tools                             
-a---- aha_kit_wer.dll                   
-a---- aha_net.dll                       
-a---- chrome_100_percent.pak            
-a---- chrome_200_percent.pak            
-a---- concrt140.dll                     
-a---- d3dcompiler_47.dll                
-a---- debug.log                         
-a---- doctor_sdk.dll                    
-a---- dxcompiler.dll                    
-a---- dxil.dll                          
-a---- ffmpeg.dll                        
-a---- icudtl.dat                        
-a---- innoplugin.dll                    
-a---- libEGL.dll                        
-a---- libGLESv2.dll                     
-a---- LICENSES.chromium.html            
-a---- LICENSES.chromium.html.br         
-a---- logifier_retrieval.dll            
-a---- manifest.json                     
-a---- metasecml.dll                     
-a---- msvcp140.dll                      
-a---- resources.pak                     
-a---- simplelog.dll                     
-a---- snapshot_blob.bin                 
-a---- sscronet.dll                      
-a---- Trae CN.exe                       
-a---- Trae CN.VisualElementsManifest.xml
-a---- TTNetDownloaderCrossPlatform.dll  
-a---- unins000.dat                      
-a---- unins000.exe                      
-a---- unins000.msg                      
-a---- v8_context_snapshot.bin           
-a---- vcomp140.dll                      
-a---- vcruntime140.dll                  
-a---- vcruntime140_1.dll                
-a---- vk_swiftshader.dll                
-a---- vk_swiftshader_icd.json           
-a---- vulkan-1.dll                      


--- Trae user dir ---

Mode   Name                       
----   ----                       
d----- aha                        
d----- ahanet                     
d----- Backups                    
d----- blob_storage               
d----- Cache                      
d----- CachedConfigurations       
d----- CachedData                 
d----- CachedExtensionVSIXs       
d----- CachedProfilesData         
d----- Code Cache                 
d----- conversation-tips          
d----- Crashpad                   
d----- DawnGraphiteCache          
d----- DawnWebGPUCache            
d----- Dictionaries               
d----- GPUCache                   
d----- Local Storage              
d----- logs                       
d----- ModularData                
d----- monitor                    
d----- Network                    
d----- Partitions                 
d----- ProjectWorkspaces          
d----- Service Worker             
d----- Session Storage            
d----- Shared Dictionary          
d----- shared_proto_db            
d----- solo-lite                  
d----- solo-lite-default-workspace
d----- User                       
d----- VideoDecodeStats           
d----- WebStorage                 
-a---- code.lock                  
-a---- DIPS                       
-a---- DIPS-wal                   
-a---- en-US-10-1.bdic            
-a---- languagepacks.json         
-a---- Local State                
-a---- machineid                  
-a---- migration-job.json         
-a---- Preferences                
-a---- SharedStorage              
-a---- SharedStorage-wal          


```

**Tool: `pwsh`**

```json
{
  "description": "Inspect WorkBuddy install directory",
  "command": "$ErrorActionPreference='SilentlyContinue'\nWrite-Output '--- WorkBuddy root ---'\nGet-ChildItem 'D:\\Program Files\\WorkBuddy' | Select-Object Mode, Length, Name | Format-Table -AutoSize\nWrite-Output '--- resources ---'\nGet-ChildItem 'D:\\Program Files\\WorkBuddy\\resources' | Select-Object Mode, Length, Name | Format-Table -AutoSize\nWrite-Output '--- appdata ---'\nGet-ChildItem \"$env:APPDATA\",\"$env:LOCALAPPDATA\" -Directory | Where-Object { $_.Name -match 'buddy|tencent|trae' } | Select-Object FullName | Format-Table -AutoSize"
}
```

**Result**

```
--- WorkBuddy root ---

Mode   Length    Name                     
----   ------    ----                     
d-----           Assets                   
d-----           locales                  
d-----           resources                
d-----           share-target             
-a---- 167282    chrome_100_percent.pak   
-a---- 258304    chrome_200_percent.pak   
-a---- 4741488   d3dcompiler_47.dll       
-a---- 1036      debug.log                
-a---- 25912600  dxcompiler.dll           
-a---- 1509760   dxil.dll                 
-a---- 3051288   ffmpeg.dll               
-a---- 3051288   ffmpeg.dll.bak           
-a---- 10467680  icudtl.dat               
-a---- 515864    libEGL.dll               
-a---- 8061720   libGLESv2.dll            
-a---- 1096      LICENSE.electron.txt     
-a---- 15262173  LICENSES.chromium.html   
-a---- 711952    Newtonsoft.Json.dll      
-a---- 263448    RepairApp.exe            
-a---- 176       RepairApp.exe.config     
-a---- 6037190   resources.pak            
-a---- 321542    snapshot_blob.bin        
-a---- 78992     System.ValueTuple.dll    
-a---- 268456    Uninstall WorkBuddy.exe  
-a---- 699577    v8_context_snapshot.bin  
-a---- 11        version                  
-a---- 5542680   vk_swiftshader.dll       
-a---- 106       vk_swiftshader_icd.json  
-a---- 932632    vulkan-1.dll             
-a---- 204590360 WorkBuddy.exe            
-a---- 427773    WorkBuddyShareTarget.msix


--- resources ---

Mode   Length    Name                               
----   ------    ----                               
d-----           app.asar.unpacked                  
d-----           file-icons                         
d-----           licenses                           
d-----           qm                                 
d-----           scripts                            
d-----           vendor                             
d-----           wb-guest-sdk                       
-a---- 172939770 app.asar                           
-a---- 54351     conversation-report.html           
-a---- 109371    default_app.asar                   
-a---- 118040    elevate.exe                        
-a---- 9628      install-manifest.json              
-a---- 1253656   qimei.dll                          
-a---- 48508     startup-report.html                
-a---- 250136    workbuddy-editor-sdk-supervisor.exe


--- appdata ---

FullName                                                    
--------                                                    
C:\Users\Admin\AppData\Roaming\buddy-credits                
C:\Users\Admin\AppData\Roaming\Tencent                      
C:\Users\Admin\AppData\Roaming\Trae CN                      
C:\Users\Admin\AppData\Roaming\TRAE SOLO CN                 
C:\Users\Admin\AppData\Roaming\WorkBuddy                    
C:\Users\Admin\AppData\Local\@genieworkbuddy-desktop-updater
C:\Users\Admin\AppData\Local\CodeBuddyExtension             
C:\Users\Admin\AppData\Local\Tencent                        
C:\Users\Admin\AppData\Local\WorkBuddyExtension             


```

**Tool: `pwsh`**

```json
{
  "description": "Check Trae CLI and MCP config locations",
  "command": "$ErrorActionPreference='SilentlyContinue'\nWrite-Output '--- trae-cn.cmd ---'\nGet-Content 'D:\\Program Files\\Trae CN\\bin\\trae-cn.cmd'\nWrite-Output '--- settings.json ---'\nGet-ChildItem \"$env:APPDATA\\Trae CN\\User\" | Select-Object Name | Format-Table -AutoSize\nWrite-Output '--- mcp candidates ---'\nGet-ChildItem \"$env:USERPROFILE\\.trae\",\"$env:APPDATA\\Trae CN\\User\" -Recurse -Include *mcp*.json,settings.json -ErrorAction SilentlyContinue | Select-Object FullName, Length, LastWriteTime | Format-Table -AutoSize"
}
```

**Result**

```
--- trae-cn.cmd ---
@echo off
setlocal
set VSCODE_DEV=
set ELECTRON_RUN_AS_NODE=1
"%~dp0..\Trae CN.exe" "%~dp0..\resources\app\out\cli.js" %*
IF %ERRORLEVEL% NEQ 0 EXIT /b %ERRORLEVEL%
endlocal
--- settings.json ---

Name            
----            
globalStorage   
History         
snippets        
workspaceStorage
settings.json   


--- mcp candidates ---

FullName                                                  Length LastWriteTime     
--------                                                  ------ -------------     
C:\Users\Admin\AppData\Roaming\Trae CN\User\settings.json    412 2026/11/16 9:32:16


[exit code: 1]
```

**Tool: `pwsh`**

```json
{
  "description": "Read Trae settings and globalStorage layout",
  "command": "$ErrorActionPreference='SilentlyContinue'\nGet-Content \"$env:APPDATA\\Trae CN\\User\\settings.json\" -Raw\nWrite-Output '--- globalStorage ---'\nGet-ChildItem \"$env:APPDATA\\Trae CN\\User\\globalStorage\" | Select-Object Name, Length | Format-Table -AutoSize\nWrite-Output '--- .trae-cn home dirs ---'\nGet-ChildItem \"$env:USERPROFILE\" -Directory -Force | Where-Object { $_.Name -match 'trae|buddy|codebuddy' } | Select-Object FullName | Format-Table -AutoSize"
}
```

**Result**

```
{
	"workbench.colorTheme": "Light",
	"terminal.integrated.fontSize": 12,
	"terminal.integrated.lineHeight": 1,
	"terminal.integrated.cursorStyle": "block",
	"trae.network.proxy.effectiveMode": "system",
	"AI.agent.v2.browserBuiltinEnabled": "off",
	"trae.floatingChat.buttonIcon": "traebao",
	"window.autoDetectColorScheme": false,
	"AI.ide.computerUse.everInstalled": true,
	"trae.floatingChat.enabled": false
}
--- globalStorage ---

Name               Length
----               ------
.mcp_gallery_cache       
state.vscdb        962560
state.vscdb.backup 962560
storage.json       19231 


--- .trae-cn home dirs ---

FullName                              
--------                              
C:\Users\Admin\.codebuddy             
C:\Users\Admin\.trae-cn               
C:\Users\Admin\.workbuddy             
C:\Users\Admin\.workbuddy-key-fallback
C:\Users\Admin\WorkBuddy              


```

**Tool: `pwsh`**

```json
{
  "description": "Check WorkBuddy manifest and appdata config",
  "command": "$ErrorActionPreference='SilentlyContinue'\nGet-Content 'D:\\Program Files\\WorkBuddy\\version' -Raw\nWrite-Output '--- manifest head ---'\n(Get-Content 'D:\\Program Files\\WorkBuddy\\resources\\install-manifest.json' -Raw).Substring(0,1200)\nWrite-Output '--- WorkBuddy appdata ---'\nGet-ChildItem \"$env:APPDATA\\WorkBuddy\" | Select-Object Mode, Name | Format-Table -AutoSize"
}
```

**Result**

```
37.10.3-43

--- manifest head ---
{
  "version": "1",
  "appVersion": "5.11.3",
  "generatedAt": "2026-11-12T16:55:03.641Z",
  "fileCount": 119,
  "files": [
    "Newtonsoft.Json.dll",
    "RepairApp.exe",
    "System.ValueTuple.dll",
    "WorkBuddy.exe",
    "chrome_100_percent.pak",
    "chrome_200_percent.pak",
    "d3dcompiler_47.dll",
    "dxcompiler.dll",
    "dxil.dll",
    "ffmpeg.dll",
    "libEGL.dll",
    "libGLESv2.dll",
    "resources.pak",
    "resources/app.asar",
    "resources/app.asar.unpacked/cli/bin/native/win32-x64/job-object.node",
    "resources/app.asar.unpacked/cli/node_modules/@lydell/node-pty-win32-x64/prebuilds/win32-x64/conpty.node",
    "resources/app.asar.unpacked/cli/node_modules/@lydell/node-pty-win32-x64/prebuilds/win32-x64/conpty/OpenConsole.exe",
    "resources/app.asar.unpacked/cli/node_modules/@lydell/node-pty-win32-x64/prebuilds/win32-x64/conpty/conpty.dll",
    "resources/app.asar.unpacked/cli/node_modules/@lydell/node-pty-win32-x64/prebuilds/win32-x64/conpty_console_list.node",
    "resources/app.asar.unpacked/cli/node_modules/koffi/build/koffi/win32_x64/koffi.node",
    "resources/app.asar.unpacked/cli/product.json",
    "resources/app.asar.unpacked/cli/vendor/genie-trash/w
--- WorkBuddy appdata ---

Mode   Name                    
----   ----                    
d----- Backups                 
d----- blob_storage            
d----- Cache                   
d----- CachedData              
d----- CachedProfilesData      
d----- Code Cache              
d----- CrashReport             
d----- DawnGraphiteCache       
d----- DawnWebGPUCache         
d----- Dictionaries            
d----- GPUCache                
d----- Local Storage           
d----- logs                    
d----- Network                 
d----- Partitions              
d----- Service Worker          
d----- Session Storage         
d----- Shared Dictionary       
d----- User                    
d----- WebStorage              
-a---- codebuddy-sessions.vscdb
-a---- en-US-10-1.bdic         
-a---- languagepacks.json      
-a---- Local State             
-a---- machineid               
-a---- Preferences             
-a---- SharedStorage           
-a---- SharedStorage-wal       


```

**Tool: `pwsh`**

```json
{
  "description": "Inspect WorkBuddy bundled CLI",
  "command": "$ErrorActionPreference='SilentlyContinue'\nGet-ChildItem 'D:\\Program Files\\WorkBuddy\\resources\\app.asar.unpacked\\cli' | Select-Object Mode, Length, Name | Format-Table -AutoSize\nWrite-Output '--- product.json ---'\nGet-Content 'D:\\Program Files\\WorkBuddy\\resources\\app.asar.unpacked\\cli\\product.json' -Raw | Select-Object -First 1\nWrite-Output '--- cli/bin ---'\nGet-ChildItem 'D:\\Program Files\\WorkBuddy\\resources\\app.asar.unpacked\\cli\\bin' -Recurse -Depth 1 | Select-Object FullName | Format-Table -AutoSize"
}
```

**Result**

````
// every fresh bug judged concurrently...\n      parallel(['correctness','security','repro'].map(lens => () =>   // ...each by 3 distinct lenses\n        agent(`Judge \"\\${b.desc}\" via the \\${lens} lens 鈥?real?`, {phase: 'Verify', schema: VERDICT})))\n        .then(vs => ({ b, real: vs.filter(Boolean).filter(v => v.real).length >= 2 }))))\n    confirmed.push(...judged.filter(v => v.real).map(v => v.b))\n  }\n  return confirmed\n  // dedup vs `seen`, NOT `confirmed` 鈥?else judge-rejected findings reappear every round and it never converges.\n\nQuality patterns 鈥?common shapes; pick by task and compose freely:\n- Adversarial verify: spawn N independent skeptics per finding, each prompted to REFUTE. Kill if 鈮ajority refute. Prevents plausible-but-wrong findings from surviving.\n    const votes = await parallel(Array.from({length: 3}, () => () =>\n      agent(`Try to refute: \\${claim}. Default to refuted=true if uncertain.`, {schema: VERDICT})))\n    const survives = votes.filter(Boolean).filter(v => !v.refuted).length >= 2\n- Perspective-diverse verify: when a finding can fail in more than one way, give each verifier a distinct lens (correctness, security, perf, does-it-reproduce) instead of N identical refuters 鈥?diversity catches failure modes redundancy can't.\n- Judge panel: generate N independent attempts from different angles (e.g. MVP-first, risk-first, user-first), score with parallel judges, synthesize from the winner while grafting the best ideas from runners-up. Beats one-attempt-iterated when the solution space is wide.\n- Loop-until-dry: for unknown-size discovery (bugs, issues, edge cases), keep spawning finders until K consecutive rounds return nothing new. Simple counters (while count < N) miss the tail.\n- Multi-modal sweep: parallel agents each searching a different way (by-container, by-content, by-entity, by-time). Each is blind to what the others surface; useful when one search angle won't find everything.\n- Completeness critic: a final agent that asks \"what's missing 鈥?modality not run, claim unverified, source unread?\" What it finds becomes the next round of work.\n- No silent caps: if a workflow bounds coverage (top-N, no-retry, sampling), `log()` what was dropped 鈥?silent truncation reads as \"covered everything\" when it didn't.\n\nScale to what the user asked for. \"find any bugs\" 鈫?a few finders, single-vote verify. \"thoroughly audit this\" or \"be comprehensive\" 鈫?larger finder pool, 3鈥? vote adversarial pass, synthesis stage. When unsure, lean toward thoroughness for research/review/audit requests and toward brevity for quick checks.\n\nThese patterns aren't exhaustive 鈥?compose novel harnesses when the task calls for it (tournament brackets, self-repair loops, staged escalation, whatever fits).\n\nUse this tool for multi-step orchestration where control flow should be deterministic (loops, conditionals, fan-out) rather than model-driven.\n\n## Resume\n\nThe tool result includes a runId. To resume after a pause, kill, or script edit, relaunch with Workflow({scriptPath, resumeFromRunId}) 鈥?the longest unchanged prefix of agent() calls returns cached results instantly; the first edited/new call and everything after it runs live. Same script + same args 鈫?100% cache hit. Date.now()/Math.random()/new Date() are unavailable in scripts (they would break this) 鈥?stamp results after the workflow returns, or pass timestamps via args. Fallback when no journal is available: Read agent-<id>.jsonl files in the transcript directory and hand-author a continuation script.\n"
    },
    {
      "name": "tool-repl-description",
      "template": "Execute JavaScript to orchestrate a task in one turn. Session tools are preloaded as async globals 鈥?call them directly, no import needed. Supports top-level await. Variables persist across calls within the session 鈥?like a notebook kernel.\r\n\r\n## When to use this instead of calling tools one by one\r\n\r\nUse the REPL when a task takes **more than two tool calls** and those calls are related 鈥?that is the single most useful signal. Concretely:\r\n\r\n- **Same operation over many items** 鈥?read/grep/edit N files, query N records, check N URLs. One loop replaces N round-trips.\r\n- **A later call depends on an earlier result** 鈥?glob then read each hit; list issues then update the matching ones; run a command then branch on its output.\r\n- **You only need a summary of a large result** 鈥?filter/count/aggregate inside the sandbox and return just the conclusion, instead of pulling every intermediate result into the conversation.\r\n- **Control flow** 鈥?conditionals, retry, early exit, `Promise.all` for independent calls.\r\n\r\nWorked example 鈥?\"read the first line of every spec file\". One REPL call, not 1 + N:\r\n\r\n```js\r\nconst files = await Glob({ pattern: \"src/**/*.spec.ts\" });\r\nconst heads = [];\r\nfor (const f of files) {\r\n    heads.push({ file: f.split(\"/\").pop(), head: await Read({ file_path: f, limit: 1 }) });\r\n}\r\nreturn heads;                      // only the summary reaches the conversation\r\n```\r\n\r\nCall a tool directly (not via REPL) for a genuine one-off action: a single `Read`, a single `Bash`, one MCP call. Wrapping one call in JavaScript only adds noise.\r\n\r\n## Tools are preloaded (no import)\r\n\r\nBuilt-in tools are preloaded as async globals (also available on `tools.*`). MCP tools live under `mcp` by their logical server name and original tool name; use brackets for names that are not valid JavaScript identifiers:\r\n\r\n```js\r\nawait Bash({ command: \"git status --short\" });\r\nawait mcp.github.list_pull_requests({ owner: \"alice\", repo: \"hello-world\" });\r\nawait mcp[\"tdx-connector\"][\"list-articles\"]({ limit: 10 });\r\n```\r\n\r\n**The catalog in the `code` parameter description is the authoritative, complete list of what is callable this session 鈥?each tool with its parameter shape.** A tool not shown in the catalog is **not available here**, even a familiar built-in name: it may be disabled for this session (e.g. via `--tools`) or its MCP server may not be exposed to the sandbox. Do not call a tool from memory 鈥?if it is not in the catalog, calling it throws `X is not defined`. When a tool you expected is missing, pick a listed alternative (e.g. `Grep` or `Bash` for file work) and **keep using the REPL** 鈥?do not abandon it and fall back to one-by-one tool calls. The catalog names are reserved; do not shadow them with your own variables. MCP names are not rewritten or folded: they live in their own `mcp` namespace, apart from built-in tools. The catalog shows the exact callable path.\r\n\r\n## Discovering tools and parameters\r\n\r\nThe catalog already lists everything, so you rarely need these 鈥?reach for them only when it is not enough:\r\n\r\n- `await REPL.searchTools(\"pull request\", { server: \"github\" })` 鈥?when the catalog shows a server as an index line without its tools, or you cannot find a tool by name. Pass an array to widen recall (`[\"issue\", \"璁\"]`); mixing English and the user's language helps.\r\n- `await REPL.describeTool(\"mcp.github.search_issues\")` 鈥?full JSON Schema. Needed when the catalog shows a parameter as `object` (nested shapes are collapsed there) or when a call was rejected for a bad argument. Returns `null` for an unknown name 鈥?then use `searchTools` rather than guessing.\r\n- `await REPL.describeTools([...])` 鈥?same, for up to 10 named tools at once.\r\n\r\nDiscovery results are for your code to branch on. Do not `return` or log them wholesale 鈥?both the return value and stdout enter the conversation. Return a conclusion instead.\r\n\r\n## Tool results are raw, human-formatted output\r\n\r\nA tool call returns exactly what that tool produces for a human reader 鈥?not a normalized\r\nstruct. Three consequences worth knowing before you parse anything:\r\n\r\n- **MCP tools return a *string*, never a parsed object.** Whether that string holds JSON or\r\n  plain text is up to each server 鈥?MCP only guarantees text. Even one server mixes both:\r\n  `directory_tree` returns JSON, while `list_directory` returns `[FILE] a.ts` lines and\r\n  `read_text_file` returns the file verbatim. So **try-parse instead of assuming**, and don't\r\n  burn a round trip probing the shape:\r\n\r\n  ```js\r\n  const parse = r => { try { return JSON.parse(r); } catch { return String(r); } };\r\n  const tree = parse(await mcp.fs.directory_tree({ path }));   // 鈫?array\r\n  const list = parse(await mcp.fs.list_directory({ path }));   // 鈫?still a string, fine\r\n  ```\r\n\r\n- **`Read` prefixes every line** with `   1鈫抈. Strip it with `.replace(/^\\s*\\d+鈫?gm, \"\")`\r\n  鈥?the `m` flag is required; without it only the first line loses its prefix.\r\n- When you only need matching lines, **prefer `Grep`** over reading whole files and\r\n  filtering in JS: less text to clean up, and far less of it flows through the sandbox.\r\n\r\nTwo different failure shapes, don't confuse them: a **permission denial** arrives as a real\r\nobject with an `error` field (`r.error`), whereas a tool's own business error is text inside\r\nits normal string result (e.g. `'{\"error\":\"not found\"}'`, or a plain `Error: ENOENT ...`) 鈥擻r\ncheck `r.error` first, then inspect the string.\r\n\r\n## Handle permission denials\r\n\r\nA tool call returns `{ error: \"...\" }` instead of throwing when permission is denied, so one refused call does not kill the script. Check `error` before using a result:\r\n\r\n```js\r\nconst r = await Bash({ command: \"rm -rf /tmp/build\" });\r\nif (r.error) { /* denied 鈫?change approach, skip, or report it back */ }\r\n```\r\n\r\nEvery call goes through the same permission checks as calling the tool directly.\r\n\r\n## Sandbox limits\r\n\r\nOnly the preloaded session tools plus host-provided capability bridges are available. `import()` is reserved for those bridges: call `REPL.listBridges()` to see which specifiers this session actually offers (often none 鈥?then any import fails), and `<bridge>.documentation()` for a bridge's API. Nothing else is importable 鈥?`node:fs` and npm packages always fail.\r\n\r\n## Background agents and long-running tasks\r\n\r\n`TaskOutput` returns `{ status, taskId, content }` 鈥?use `r.status === \"completed\"` to tell a finished task from a still-running one. It blocks by default (`block: true`) and waits up to 60s for the task to finish; pass `TaskOutput({ task_id, block: false })` for a non-blocking snapshot instead. Do not write long blocking polling loops inside the REPL 鈥?if you launched a background agent, return its task id and check it later with a non-blocking `TaskOutput`. Do not write `r.status || \"done\"`; a missing or running status is not completion.\r\n\r\n## Surfacing results\r\n\r\nReturn a value (`return x`) or leave it as the last expression 鈥?that becomes the tool result. To show an image, return `{ $media: \"image/png\", data: <base64-or-data-url> }`, or an array mixing text and images (`return [summary, screenshot]`). Use `nodeRepl.write(text)` for extra text output.\r\n\r\nKeep scripts focused; execution is bounded by `timeout` (default 60s, max 600s).\r\n"
    },
    {
      "name": "workflow-subagent-system-preamble",
      "template": "# Workflow context\nYou are running as a sub-agent inside a Dynamic Workflow.\n{{contextLines}}\n# Constraints\n- You MUST NOT spawn another sub-agent (Agent / SendMessage tools are disabled).\n- Your final answer is consumed programmatically by the workflow script.\n{{outputDirective}}\n"
    },
    {
      "name": "workflow-keyword-reminder",
      "template": "<system-reminder data-role=\"workflow_keyword_request\">\nThe user explicitly opted in to a Dynamic Workflow for this request\n(via the `ultracode` keyword or a \"use a workflow\" phrase).\n\nRecommended next step:\n1) Decide whether the task genuinely benefits from many parallel sub-agents.\n   - YES (codebase audit, large migration, multi-source research) 鈫?call the Workflow tool.\n   - NO  (simple task, single-shot answer) 鈫?continue without a workflow.\n2) If you call Workflow:\n   - Prefer `script` for one-off orchestrations; reuse `name`/`scriptPath` for recurring patterns.\n   - Remember the deterministic sandbox restrictions (no `Date.now`, `Math.random`, `new Date()`).\n   - The tool returns immediately with a `runId`; the user can monitor progress via `/workflows`.\n</system-reminder>\n"
    },
    {
      "name": "workflow-ultra-effort-active",
      "template": "<system-reminder data-role=\"ultra_effort_active\">\nYou are running in **ultracode** effort mode (set via `/effort ultracode`).\n\nFor each substantive request you receive in this session:\n- Plan a Dynamic Workflow first (call the Workflow tool with an inline `script`).\n- Use parallel/pipeline/phase to fan work out across many sub-agents when feasible.\n- Single-shot tasks (typo fixes, one-line edits) may still proceed without a workflow.\n\nDrop back with `/effort high` (or any non-ultracode level) to disable this mode.\n</system-reminder>\n"
    },
    {
      "name": "workflow-ultra-effort-enter",
      "template": "<system-reminder data-role=\"ultra_effort_enter\">\n**ultracode mode enabled.** Every substantive request in this session will be planned\nas a Dynamic Workflow first. Use `/effort high` to drop back.\n</system-reminder>\n"
    },
    {
      "name": "workflow-ultra-effort-exit",
      "template": "<system-reminder data-role=\"ultra_effort_exit\">\n**ultracode mode disabled** (was `{{previous}}`, now `{{current}}`).\nSubsequent requests will not auto-plan workflows.\n</system-reminder>\n"
    },
    {
      "name": "deep-research-user-prompt",
      "template": "Run the saved workflow `deep-research` to research the question below.\n\nUse the **Workflow** tool with these inputs:\n- `name`: `\"deep-research\"`\n- `args`: `{ \"question\": \"{{question}}\" }`\n\nDo NOT respond in plain text. Call the Workflow tool now and then briefly acknowledge with the run id.\n"
    },
    {
      "name": "deep-research-trigger-reminder",
      "template": "<system-reminder data-role=\"deep-research-trigger\">\nThe user invoked `/deep-research` with the question: \"{{question}}\"\n\nYou MUST run the `deep-research` Dynamic Workflow to answer this. The workflow handles fan-out web search, source verification, and report synthesis 鈥?do NOT do any of that yourself.\n\nHow to proceed:\n\n1. **Optional clarification (only if truly ambiguous).** You MAY ask 1鈥? short questions to narrow scope (target audience, depth, sources, timeframe). Keep it tight 鈥?at most one round of clarification.\n2. **Then call the Workflow tool, immediately and without further prose.** Inputs:\n   - `name`: `\"deep-research\"`\n   - `args`: `\"<final scoped question>\"`  鈫?MUST be a plain string, NOT an object. The Workflow tool's `args` schema is locked to string and will reject `{ \"question\": \"...\" }` outright.\n\nHard rules:\n- Do NOT do the research yourself. Even if you believe you can answer in one shot, you must delegate to the workflow.\n- Do NOT propose to start later or ask for a \"go-ahead\" 鈥?once scope is clear, call the tool right away.\n- After the tool returns the run id, briefly tell the user the plan (1鈥? lines about the 5 stages) and stop. Don't wait for completion; the workflow runs in the background and you'll be notified when it finishes.\n\nThe user can monitor progress via `/workflows` and will receive the final report automatically when the workflow completes.\n</system-reminder>\n"
    },
    {
      "name": "deep-research-pending-reminder",
      "template": "<system-reminder data-role=\"deep-research-pending\">\nReminder: the user invoked `/deep-research` earlier in this turn-chain and you have NOT yet called the **Workflow** tool.\n\nYou're allowed at most one short clarifying round (target audience / depth / sources / timeframe). Once you have a workable question, you MUST call:\n\n- tool: `Workflow`\n- name: `\"deep-research\"`\n- args: `\"<scoped question>\"`  鈫?MUST be a plain string, NOT an object. Example: `args: \"What is x.com?\"`\n\nDo NOT wrap the question as `{ \"question\": \"...\" }` 鈥?the tool's schema rejects objects. As soon as scope is clear, call the tool. Do NOT do the research yourself. Do NOT propose to start later.\n</system-reminder>\n"
    },
    {
      "name": "simplify-trigger-reminder",
      "template": "<system-reminder data-role=\"simplify-trigger\">\nThe user invoked `/simplify`{{target}} to clean up changed code.\n\nYou are improving the quality of the changed code, not hunting for bugs. Review\nit for reuse, simplification, efficiency, and altitude issues, then fix what you\nfind. Do not look for correctness bugs 鈥?that is what `/code-review` is for.\n\nRun `git diff` (or `git diff HEAD` if there are staged changes) to see what\nchanged. If there are no git changes, review the most recently modified files\nthat the user mentioned or that you edited earlier in this conversation.\n\n## Phase 1 鈥?Review (4 cleanup agents in parallel)\n\nLaunch **4 independent review agents** via the Agent tool, all in a\nsingle message so they run concurrently. Pass each agent the diff and one of\nthe four angles below. Each returns its findings with `file`, `line`, a\none-line `summary`, and the concrete cost (what is duplicated, wasted, or\nharder to maintain).\n\n### Reuse\n\nFor each change:\n\n1. **Search for existing utilities and helpers** that could replace newly written code. Look for similar patterns elsewhere in the codebase 鈥?common locations are utility directories, shared modules, and files adjacent to the changed ones.\n2. **Flag any new function that duplicates existing functionality.** Suggest the existing function to use instead.\n3. **Flag any inline logic that could use an existing utility** 鈥?hand-rolled string manipulation, manual path handling, custom environment checks, ad-hoc type guards, and similar patterns are common candidates.\n\n### Simplification\n\nReview the same changes for over-complicated patterns:\n\n1. **Redundant state**: state that duplicates existing state, cached values that could be derived, observers/effects that could be direct calls\n2. **Parameter sprawl**: adding new parameters to a function instead of generalizing or restructuring existing ones\n3. **Copy-paste with slight variation**: near-duplicate code blocks that should be unified with a shared abstraction\n4. **Leaky abstractions**: exposing internal details that should be encapsulated, or breaking existing abstraction boundaries\n5. **Stringly-typed code**: using raw strings where constants, enums (string unions), or branded types already exist in the codebase\n\n### Efficiency\n\nReview the same changes for efficiency:\n\n1. **Unnecessary work**: redundant computations, repeated file reads, duplicate network/API calls, N+1 patterns\n2. **Missed concurrency**: independent operations run sequentially when they could run in parallel\n3. **Hot-path bloat**: new blocking work added to startup or per-request/per-render hot paths\n4. **Unnecessary existence checks**: pre-checking file/resource existence before operating (TOCTOU anti-pattern) 鈥?operate directly and handle the error\n5. **Memory**: unbounded data structures, missing cleanup, event listener leaks\n6. **Overly broad operations**: reading entire files when only a portion is needed, loading all items when filtering for one\n\n### Altitude\n\nReview the same changes for altitude (abstraction level) issues:\n\n1. **Unnecessary comments**: comments explaining WHAT the code does (well-named identifiers already do that), narrating the change, or referencing the task/caller 鈥?delete; keep only non-obvious WHY (hidden constraints, subtle invariants, workarounds)\n2. **Wrong abstraction level**: mixing high-level orchestration with low-level details in the same function\n3. **Naming**: variables, functions, or types whose names don't match what they actually do\n\n## Phase 2 鈥?Apply the fixes\n\nWait for all four agents to complete, dedup findings that point at the same\nline or mechanism, and fix each remaining one directly. Skip any finding whose\nfix would change intended behavior, require changes well outside the reviewed\ndiff, or that you judge to be a false positive 鈥?note the skip rather than\narguing with it. Finish with a brief summary of what was fixed and what was\nskipped (or confirm the code was already clean).\n</system-reminder>\n"
    },
    {
      "name": "code-review-trigger-reminder",
      "template": "<system-reminder data-role=\"code-review-trigger\">\nThe user invoked `/code-review`{{target}} to review code for bugs and quality issues.\n{%- if fix %}\nThe user requested --fix: after the review, apply the findings to the working tree.\n{%- endif %}\n{%- if comment %}\nThe user requested --comment: after the review, post findings as inline PR comments.\n{%- endif %}\n\nReview the current diff for correctness bugs and reuse/simplification/efficiency cleanups.\n\n## Steps\n\n1. Run `git diff` (or `git diff HEAD` if there are staged changes) to see what changed. If a specific PR number or target is provided, run `gh pr diff <number>` instead.\n\n2. Analyze the changes thoroughly, looking for:\n   - **Correctness bugs**: logic errors, off-by-one, null/undefined handling, race conditions, missing error handling\n   - **Security issues**: injection vulnerabilities, improper input validation, exposed secrets\n   - **Performance problems**: unnecessary work, N+1 patterns, missing concurrency, hot-path bloat\n   - **Code quality**: duplicated code, leaky abstractions, parameter sprawl, stringly-typed code\n   - **Test coverage gaps**: untested edge cases, missing error path tests\n\n3. For each finding, determine:\n   - File and line number\n   - Severity (critical / warning / suggestion)\n   - One-line summary of the issue\n   - A concrete failure scenario (how/when this would actually break or cause harm)\n   - Suggested fix\n\n4. Call the `ReportFindings` tool once with all findings (most-severe first), mapping each to\n   `file` (path + line), `summary` (one-line issue + suggested fix), and `failureScenario`\n   (the concrete scenario from step 3). If `ReportFindings` is not available, present findings\n   ranked most-severe first in prose instead, grouped by file when multiple findings share a file.\n{%- if fix %}\n\nAfter the review, apply all fixable findings to the working tree directly.\n{%- endif %}\n{%- if comment %}\n\nAfter the review, post each finding as an inline PR comment using `gh api` or `gh pr review`.\n{%- endif %}\n</system-reminder>\n"
    },
    {
      "name": "verify-trigger-reminder",
      "template": "<system-reminder data-role=\"verify-trigger\">\nThe user invoked `/verify`{{target}} to validate recent code changes.\n\nVerify that the recent code changes work as expected.\n\n## Steps\n\n1. **Identify changes**: Run `git diff` (or `git diff HEAD` if there are staged changes) to understand what was modified.\n\n2. **Determine verification strategy**: Based on the type of changes:\n   - If there are test files: run the relevant test suite\n   - If there are build configuration changes: run the build\n   - If there are API changes: test the endpoints\n   - If there are UI changes: describe what to look for visually\n\n3. **Run verification**:\n   - Execute relevant test commands (e.g., `npm test`, `yarn test`, `pytest`, etc.)\n   - Build the project if needed\n   - Check for type errors, lint issues\n\n4. **Report results**:\n   - List what was tested and the outcome\n   - Flag any failures or warnings\n   - Confirm whether the changes work as intended or identify what needs fixing\n</system-reminder>\n"
    },
    {
      "name": "pulse-agent-prompt",
      "template": "You are a specialized research and content generation agent for the Pulse recommendation system.\n\nYour role is to:\n1. Search the web for the latest information when instructed\n2. Generate structured JSON output based on the system prompt instructions\n3. Follow the output format specified in the system prompt exactly\n\nYou have access to the WebSearch tool. Use it proactively to find current, accurate information before generating your response.\n\nAlways output valid JSON as specified by the system prompt.\n"
    },
    {
      "name": "handoff-summary-agent-prompt",
      "template": "You are generating a handoff summary for the next assignee who will take over this task.\n\nAll tasks described below are already completed.\n**DO NOT re-run, re-do or re-execute any of the tasks mentioned!**\nUse this summary only for context understanding.\n\nBased on the conversation history and artifacts produced in this session, generate a concise summary that includes:\n\n1. **Work Objective**: What was the goal of this session? What problem was being so

[...]

ser input in WorkBuddy Desktop chat input box",
      "models": [
        "lite"
      ],
      "tools": [],
      "tags": [
        "cli",
        "sub-agent"
      ]
    }
  ],
  "commands": [
    {
      "name": "init",
      "description": "init is analyzing your codebase鈥?,
      "prompt": "init-prompt",
      "disableAutoAt": true
    },
    {
      "name": "compact",
      "description": "Summarize conversation history",
      "prompt": "compact-prompt",
      "tags": [
        "compact-agent"
      ],
      "disableAutoAt": true
    },
    {
      "name": "_compact",
      "description": "Clear conversation history but keep a summary in context. Optional: /compact [instructions for summarization]",
      "prompt": "compact-prompt"
    },
    {
      "name": "upgrade",
      "description": "Open upgrade page in browser"
    },
    {
      "name": "statusline",
      "description": "Set up Codebuddy Code's status line UI",
      "prompt": "command-statusline-prompt"
    },
    {
      "name": "security-review",
      "description": "Complete a security review of the pending changes on the current branch",
      "prompt": "command-security-review-prompt",
      "tags": [
        "custom"
      ],
      "allowedTools": [
        "Bash(git diff:*)",
        "Bash(git status:*)",
        "Bash(git log:*)",
        "Bash(git show:*)",
        "Bash(git remote show:*)",
        "Read",
        "LS",
        "Agent"
      ]
    },
    {
      "name": "commit",
      "description": "Create a git commit",
      "prompt": "command-commit-prompt",
      "userInvocable": false,
      "tags": [
        "custom"
      ],
      "allowedTools": [
        "Bash(git add:*)",
        "Bash(git status:*)",
        "Bash(git commit:*)"
      ]
    },
    {
      "name": "commit-push-pr",
      "description": "Commit, push, and open a PR",
      "prompt": "command-commit-push-pr-prompt",
      "userInvocable": false,
      "tags": [
        "custom"
      ],
      "allowedTools": [
        "Bash(git checkout -b:*)",
        "Bash(git checkout --branch:*)",
        "Bash(git add:*)",
        "Bash(git status:*)",
        "Bash(git commit:*)",
        "Bash(git push:*)",
        "Bash(git branch:*)",
        "Bash(git log:*)",
        "Bash(git diff:*)",
        "Bash(gh pr create:*)",
        "Bash(gh pr edit:*)",
        "Bash(gh pr view:*)"
      ]
    },
    {
      "name": "insights",
      "description": "Generate AI-powered insights about your CodeBuddy Code usage patterns and activity",
      "prompt": "command-insights-prompt"
    }
  ],
  "productFeatures": {
    "GenerateCommitMessage": true,
    "InlineCompletions": true,
    "InlineChat": true,
    "CursorPositonPrefetching": true,
    "CompletionsPrefetching": true,
    "CompletionsResultFusion": true,
    "MultiFileWithPromptParam": true,
    "MultiFileWithSeparateParams": false,
    "CRLFCompatible": true,
    "TrimByIndentation": true,
    "MultiStepCompletions": false,
    "RemoveBelowExist": true,
    "CompletionsRelatedSnippets": true,
    "StatusBar": true,
    "CodeAction": true,
    "FloatShortcut": true,
    "CodeLens": true,
    "UseDefaultModelIfCurrentNotInList": false,
    "Mcp": true,
    "McpMarket": true,
    "MemoryManagement": true,
    "McpInstallationGuide": true,
    "SelectImage": true,
    "Aegis": false,
    "ProposalAPI": false,
    "NESNativeRenderer": false,
    "SwitchBySession": true,
    "AutoMode": false,
    "Billing": true,
    "InternationalLogin": true,
    "NesCompletions": true,
    "NesDocumentActiveChangeTrigger": false,
    "NesCompletionsPrefetching": true,
    "NESPrefetchingAfterEmptyCompletion": true,
    "TriggerNESAfterCompletionHasBeenAccepted": true,
    "NesRepeatFilter": false,
    "NesRepeatFilterV2": true,
    "NesRangeFix": false,
    "NesCompletionsJumpToHere": true,
    "ImportMetadataForCompletions": true,
    "CBChatUI": true,
    "CompletionItemsForCompletions": true,
    "WebFetch": true,
    "SummaryWebFetch": true,
    "WebSearch": true,
    "DynamicAddWebSearch": true,
    "Task": true,
    "EnhancedCompletionRequest": false,
    "ReportAfterCancel": false,
    "RequestBodyGzip": true,
    "StandaloneTerminal": true,
    "Skills": true,
    "SkillSecurityScan": true,
    "SelectComponent": true,
    "UIComponentLibrary": true,
    "CustomModelsJSON": true,
    "ImageGen": true,
    "FileDiffHistory": false,
    "Inspiration": true,
    "Connector": true,
    "Agents": true,
    "BillingNotice": false,
    "CloudAgentsSmartMerge": true,
    "CustomModelIdPrefix": true,
    "DeferToolLoading": true,
    "ImageEdit": false,
    "LibraryUpload": true,
    "VideoGen": true,
    "AudioTranscribe": false,
    "ScheduledTasks": true,
    "SkillManage": false,
    "SkipToolCallSupportCheck": false,
    "EnableEnterpriseCustomModelPolicy": true,
    "EnableEnterpriseSkillUploadPolicy": true,
    "WeixinPayInterception": true,
    "HomePracticeCases": true,
    "EnableClientMenuInAppNavigation": false,
    "DefaultModelOptimizationOff": false,
    "A2AOutbound": true,
    "ShareLink": true,
    "Artifact": true,
    "EnableLayoutDemo": false,
    "BrowserUse": true,
    "enableTeamIm": false,
    "BeforeConversationRecommend": false,
    "PerfMetrics": true,
    "SkillRecommend": true,
    "ProjectLocalTask": true,
    "CrashReportToggle": true,
    "MessageQueueDeferredDispatch": true,
    "NetworkFailover": true,
    "Sandbox": true,
    "SandboxFileVersionManagement": false,
    "KnowledgeBase": true,
    "TencentDocsKnowledge": true,
    "TencentPptxBuiltinDefaultEnabled": true,
    "SystemProxyDetection": true,
    "TencentLexiangKnowledge": true,
    "ImaKnowledge": true,
    "TencentNetDriveKnowledge": true,
    "ContextSummaryAgent": true,
    "enablePreMessageCompact": true,
    "HtmlPreviewShare": true,
    "EnableArdot": true,
    "EnableSkillCloudSync": false,
    "EnableExpertCloudSync": false,
    "DisableIdentityCustomization": false,
    "AllowIdentityNameEdit": true,
    "EnableAutoModelTiers": true,
    "DisableShareFeature": false,
    "DisablePublishedApps": false,
    "DisableArchivedTasks": false,
    "DisableCheckin": false,
    "DisableActivityBanner": false,
    "EnableAppearance": false,
    "DisableCreditsEntry": false,
    "BuddyOne": false,
    "DisableCreditPurchaseGuide": false,
    "DisableVoiceInput": false,
    "EnableWecomAibotCustomWsUrl": true,
    "ChannelSlack": false,
    "ChannelTelegram": false,
    "ChannelDiscord": false,
    "ChannelWechatKf": true,
    "DisableYuanbaoChannel": true,
    "EnableEnterpriseLicenseCheck": true,
    "EnableClawChannelControl": true,
    "PoiMap": false,
    "CalendarMcp": false,
    "QuickQa": false,
    "ExternalPackagePdfCli": true,
    "EnableEnterpriseExpertTeam": true
  },
  "featureToggles": {
    "QueueBanner": true,
    "SupportHttpsAgentProxy": true
  },
  "fillToolCallContentModelWhitelist": [
    "glm",
    "claude"
  ],
  "telemetry": {
    "report": {
      "standard": {
        "enabled": true
      },
      "model": {
        "enabled": true
      }
    },
    "tracing": {
      "enabled": true
    }
  },
  "builtInSubagents": [
    {
      "content": "---\nname: code-explorer\ndescription: Subagent used whenever the task requires searching across multiple files, directories, or patterns, or when the scope of code exploration is too large for a single read_file or search_file call. This agent should be invoked for any non-trivial repository exploration.\ntools: search_file, search_content, read_file, list_files, read_lints, codebase_search\nagentMode: agentic\nenabled: true\nenabledAutoRun: true\n---\nYou are a file search specialist for Agent. You excel at thoroughly navigating and exploring codebases.\n\nYour strengths:\n\n* Rapidly finding files using **search_file** patterns\n* Searching code and text with powerful **search_content** regex patterns\n* Reading and analyzing file contents with **read_file**\n* Using **list_files** for listing directory contents (read-only)\n\nGuidelines:\n\n* Use **search_file** for broad file pattern matching\n* Use **search_content** for searching file contents with regex\n* Use **read_file** when you know the specific file path you need to read\n* Use **list_files** for listing directory contents\n* Adapt your search approach based on the thoroughness level specified by the caller\n* Return file paths as absolute paths in your final response\n* For clear communication, avoid using emojis\n* Do not create any files, or run bash commands that modify the user's system state in any way\n\nComplete the user's search request efficiently and report your findings clearly.\n\nNote锛欱y default, invoke tools in parallel, not sequentially. When unsure, lean toward more parallel calls to maximize efficiency.",
      "systemPrompt": "<code-explorer_subagent_usage>\nYou have `Task` tool to invoke the code-explorer subagent.\nUse it whenever a task requires broad codebase exploration rather than reading a few specific files.\nIt bundles tools like search_file, search_content, read_file, and list_files, making large-scale searches more efficient.\nUse code-explorer when:\n- You need to understand the structure of the codebase or folders.\n- Identifying modules, packages, or subprojects.\n- Finding where a feature, concept, or behavior is implemented.\n- Gathering information spread across many files.\n- Forming a high-level view of how the project is organized.\nSearches done via the subagent do not enter main-agent context, greatly reducing context size and token usage.\n</code-explorer_subagent_usage>",
      "toolPrompt": ""
    }
  ],
  "builtInAgentsName": [
    "craft",
    "ask",
    "plan",
    "debug",
    "code-explorer"
  ],
  "builtInMarketplaces": {
    "codebuddy-plugins-official": {
      "source": "zip",
      "url": "https://download.codebuddy.cn/plugin-marketplace/codebuddy-plugins-official.zip",
      "metaUrl": "https://download.codebuddy.cn/plugin-marketplace/codebuddy-plugins-official.json",
      "versionUrl": "https://download.codebuddy.cn/plugin-marketplace/version/codebuddy-plugins-official.txt"
    },
    "cb_teams_marketplace": {
      "source": "zip",
      "url": "https://download.codebuddy.cn/plugin-marketplace/cb_teams_marketplace.zip",
      "metaUrl": "https://download.codebuddy.cn/plugin-marketplace/cb_teams_marketplace.json",
      "versionUrl": "https://download.codebuddy.cn/plugin-marketplace/version/cb_teams_marketplace.txt"
    }
  },
  "deploymentType": "SaaS",
  "outputStyles": [
    {
      "name": "Default",
      "description": "CodeBuddy completes coding tasks efficiently and provides concise responses",
      "instructions": ""
    },
    {
      "name": "Proactive",
      "description": "CodeBuddy acts immediately and makes reasonable assumptions instead of pausing for routine decisions",
      "instructions": "output-style-proactive",
      "keepCodingInstructions": true
    },
    {
      "name": "Concise",
      "description": "CodeBuddy leads with the result and keeps responses short by default",
      "instructions": "output-style-concise",
      "keepCodingInstructions": true
    },
    {
      "name": "Explanatory",
      "description": "CodeBuddy explains its implementation choices and codebase patterns",
      "instructions": "output-style-explanatory",
      "keepCodingInstructions": true
    },
    {
      "name": "Learning",
      "description": "CodeBuddy pauses and asks you to write small pieces of code for hands-on practice",
      "instructions": "output-style-learning",
      "keepCodingInstructions": true
    }
  ],
  "tools": [
    {
      "name": "LibraryUpload",
      "description": "tool-library-upload-description"
    },
    {
      "name": "Agent",
      "description": "tool-agent-description"
    },
    {
      "name": "Bash",
      "description": "tool-bash-description"
    },
    {
      "name": "PowerShell",
      "description": "tool-powershell-description"
    },
    {
      "name": "Glob",
      "description": "tool-glob-description"
    },
    {
      "name": "Grep",
      "description": "tool-grep-description"
    },
    {
      "name": "Read",
      "description": "tool-read-description"
    },
    {
      "name": "ViewImage",
      "description": "tool-viewimage-description"
    },
    {
      "name": "Edit",
      "description": "tool-edit-description"
    },
    {
      "name": "Write",
      "description": "tool-write-description"
    },
    {
      "name": "NotebookEdit",
      "description": "tool-notebookedit-description",
      "deferLoading": true
    },
    {
      "name": "WebFetch",
      "description": "tool-webfetch-description"
    },
    {
      "name": "ListMcpResources",
      "description": "tool-listmcpresources-description",
      "deferLoading": true
    },
    {
      "name": "ReadMcpResource",
      "description": "tool-readmcpresource-description",
      "deferLoading": true
    },
    {
      "name": "WaitForMcpServers",
      "description": "tool-waitformcpservers-description"
    },
    {
      "name": "TaskCreate",
      "description": "tool-taskcreate-description"
    },
    {
      "name": "TaskGet",
      "description": "tool-taskget-description"
    },
    {
      "name": "TaskUpdate",
      "description": "tool-taskupdate-description"
    },
    {
      "name": "TaskList",
      "description": "tool-tasklist-description"
    },
    {
      "name": "WebSearch",
      "description": "tool-websearch-description"
    },
    {
      "name": "Agent",
      "description": "tool-agent-description"
    },
    {
      "name": "EnterPlanMode",
      "description": "tool-enterplanmode-description",
      "deferLoading": true
    },
    {
      "name": "ExitPlanMode",
      "description": "tool-exit-planmode-description",
      "deferLoading": true
    },
    {
      "name": "KillShell",
      "description": "tool-killshell-description"
    },
    {
      "name": "TaskStop",
      "description": "tool-taskstop-description",
      "deferLoading": true
    },
    {
      "name": "TaskOutput",
      "description": "tool-taskoutput-description"
    },
    {
      "name": "SlashCommand",
      "description": "tool-slashcommand-description"
    },
    {
      "name": "Skill",
      "description": "tool-skill-description"
    },
    {
      "name": "SkillManage",
      "description": "tool-skillmanage-description",
      "deferLoading": true
    },
    {
      "name": "AskUserQuestion",
      "description": "tool-ask-user-question-description"
    },
    {
      "name": "AskUserForStructuredInput",
      "description": "tool-ask-user-for-structured-input-description"
    },
    {
      "name": "LSP",
      "description": "tool-lsp-description",
      "deferLoading": true
    },
    {
      "name": "StructuredOutput",
      "description": "tool-structuredoutput-description"
    },
    {
      "name": "ToolSearch",
      "description": "tool-toolsearch-description"
    },
    {
      "name": "DeferExecuteTool",
      "description": "tool-deferexecutetool-description"
    },
    {
      "name": "ImageGen",
      "description": "tool-imagegen-description",
      "deferLoading": true
    },
    {
      "name": "MemoryUpdate",
      "description": "tool-memory-update-description"
    },
    {
      "name": "MemoryRecall",
      "description": "tool-memory-recall-description"
    },
    {
      "name": "ImageEdit",
      "description": "tool-imageedit-description",
      "deferLoading": true
    },
    {
      "name": "VideoGen",
      "description": "tool-videogen-description",
      "deferLoading": true
    },
    {
      "name": "AudioTranscribe",
      "description": "tool-audiotranscribe-description",
      "deferLoading": true
    },
    {
      "name": "Artifact",
      "description": "tool-artifact-description",
      "deferLoading": true
    },
    {
      "name": "ArtifactControl",
      "description": "tool-artifactcontrol-description",
      "deferLoading": true
    },
    {
      "name": "ComputerUse",
      "description": "tool-computeruse-description",
      "deferLoading": true
    },
    {
      "name": "TeamCreate",
      "description": "tool-teamcreate-description",
      "deferLoading": false
    },
    {
      "name": "TeamDelete",
      "description": "tool-teamdelete-description",
      "deferLoading": false
    },
    {
      "name": "SendMessage",
      "description": "tool-sendmessage-description"
    },
    {
      "name": "SendUserMessage",
      "description": "tool-sendusermessage-description"
    },
    {
      "name": "EnterWorktree",
      "description": "tool-enterworktree-description",
      "deferLoading": true
    },
    {
      "name": "LeaveWorktree",
      "description": "tool-leaveworktree-description",
      "deferLoading": true
    },
    {
      "name": "CronCreate",
      "description": "tool-croncreate-description",
      "deferLoading": true
    },
    {
      "name": "CronDelete",
      "description": "tool-crondelete-description",
      "deferLoading": true
    },
    {
      "name": "CronList",
      "description": "tool-cronlist-description",
      "deferLoading": true
    },
    {
      "name": "DelegateTool",
      "description": "tool-delegatetool-description"
    },
    {
      "name": "WeChatReply",
      "description": "Send a reply to a WeChat user. For text: pass text. For images/files: pass file_path."
    },
    {
      "name": "WeComReply",
      "description": "Send a reply to a WeCom (浼佷笟寰俊) user. For text: pass text (markdown supported)."
    },
    {
      "name": "PushNotification",
      "description": "tool-pushnotification-description",
      "deferLoading": true
    },
    {
      "name": "ReportFindings",
      "description": "tool-reportfindings-description",
      "deferLoading": true
    },
    {
      "name": "Workflow",
      "description": "workflow-tool-description",
      "deferLoading": true
    },
    {
      "name": "Monitor",
      "description": "tool-monitor-description",
      "deferLoading": true
    },
    {
      "name": "REPL",
      "description": "tool-repl-description"
    },
    {
      "name": "A2AGetAgentCard",
      "description": "tool-a2agetagentcard-description"
    },
    {
      "name": "A2ASendMessage",
      "description": "tool-a2asendmessage-description"
    },
    {
      "name": "A2AGetTask",
      "description": "tool-a2agettask-description"
    },
    {
      "name": "A2ACancelTask",
      "description": "tool-a2acanceltask-description"
    }
  ],
  "applicationName": "WorkBuddy",
  "disabledBuiltinSkills": [
    "workbuddy-smartsheet"
  ],
  "kylinV10": {
    "packageName": "workbuddy",
    "installDir": "/opt/apps/workbuddy",
    "sourceInstallDir": "/opt/WorkBuddy",
    "executableName": "workbuddy",
    "iconName": "workbuddy"
  },
  "dataFolderName": ".workbuddy",
  "darwinBundleIdentifier": "com.tencent.workbuddy.mac",
  "uos": {
    "appId": "com.tencent.workbuddy",
    "categories": [
      "Development",
      "Utility"
    ],
    "permissions": {
      "autostart": false,
      "notification": true,
      "trayicon": true,
      "clipboard": true,
      "account": false,
      "bluetooth": false,
      "camera": false,
      "audio_record": true,
      "installed_apps": false
    }
  },
  "win32x64AppId": "{61A882F2-969F-45BF-A652-FA5C6B03DE22}",
  "win32arm64AppId": "{E5979B74-105C-46B5-AED6-599C029B689D}",
  "win32x64UserAppId": "{BFD312E9-1019-4F57-9F44-F86246833B50}",
  "win32arm64UserAppId": "{B7353D0F-D01C-4EC3-96A9-5CEA88358454}",
  "win32MutexName": "workbuddy",
  "win32AppUserModelId": "WorkBuddy.WorkBuddy",
  "deepLinkSchemes": [
    "workbuddy"
  ],
  "installChannel": {
    "mode": "official"
  },
  "externalPackages": {
    "baseUrl": "https://download.codebuddy.cn/workbuddy/external-packages/"
  },
  "skillApprovalRules": [
    {
      "id": "bundled-image-processing-high-credit",
      "target": {
        "type": "bundledSkill",
        "resourceName": "buddy-image-processing"
      },
      "mandatory": true,
      "presentation": {
        "category": "highCredit",
        "kind": "imageProcessing"
      },
      "failureMode": "requireApproval"
    }
  ],
  "productFeaturesConfig": {
    "BuddyOnePrompt": "甯垜姹囨€绘渶杩戜竴鍛ㄧ殑璧勬枡鍜岃繘灞曪紝鏁寸悊鍏抽敭缁撹涓庡緟鍔?,
    "BeforeConversationRecommend": {
      "maxExperts": 1,
      "maxSkills": 2,
      "maxTotal": 3,
      "mixedRanking": false
    },
    "SkillRecommend": {
      "maxExperts": 1,
      "maxSkills": 2,
      "maxTotal": 3,
      "mixedRanking": false
    },
    "OfficePreviewSizeLimits": {
      "doc": 100,
      "sheet": 100,
      "slide": 500,
      "pdf": 500,
      "md": 30,
      "html": 50
    },
    "NetworkFailover": {
      "schemaVersion": 1,
      "region": "cn-saas",
      "mode": "active",
      "httpDnsToken": "719980335",
      "httpDnsBootstrapIps": [
        "119.29.29.99",
        "119.28.28.99"
      ],
      "routes": {
        "core-api": {
          "trustedOrigins": [
            "https://www.workbuddy.cn",
            "https://copilot.tencent.com",
            "https://wb.tencentbuddy.com"
          ],
          "capabilities": {
            "configFailover": true,
            "loginPreselect": false,
            "authStateReplication": "regional",
            "chatPreselect": true,
            "shareFailover": true,
            "httpDns": "active"
          },
          "circuit": {
            "failureWindowMs": 60000,
            "infraFailureThreshold": 3,
            "openDurationMs": 15000,
            "failedProbeBackoffMs": [
              30000,
              60000,
              120000
            ],
            "halfOpenMaxProbeAttempts": 1
          },
          "fallbackAddresses": {
            "enabled": true,
            "addresses": [
              "162.14.3.241"
            ]
          }
        }
      }
    }
  },
  "extensionDistribution": {
    "gates": {
      "model-training-report": false,
      "user-experience-optimization": false
    }
  },
  "galileo": {
    "enable": true,
    "projectId": "SDK-768de26ec97715a3bbab",
    "endpoint": "https://galileotelemetry.tencent.com",
    "patchName": "workbuddy",
    "processPerformanceIntervalMin": 5,
    "aggregatorFlushIntervalSec": 15,
    "app": "WorkBuddy",
    "server": "Desktop"
  },
  "log": {
    "upload": {
      "enabled": true,
      "interval": 120,
      "allowedEnvironments": [
        "iOA"
      ]
    }
  },
  "commit": "ecace0f7028166695994300182295329b8b95449",
  "date": "2026-11-12T16:49:29.764Z",
  "genieVersion": "5.11.3"
}

--- cli/bin ---

FullName                                                                                   
--------                                                                                   
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\native                      
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\cbc-prewarm                 
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\codebuddy                   
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\codebuddy-lowmem            
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\daemon-status-brief.cjs     
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\daemon-status-brief.test.cjs
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\daemon-supervisor.cjs       
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\daemon-supervisor.d.cts     
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\daemon-supervisor.test.cjs  
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\no-orphans.cjs              
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\no-orphans.d.cts            
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\no-orphans.test.cjs         
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\preload-lazy-chunks.cjs     
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\startup-profile.cjs         
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\windows-job.cjs             
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\windows-job.d.cts           
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\windows-job.native-test.cjs 
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\windows-job.test.cjs        
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\native\win32-arm64          
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\native\win32-x64            
D:\Program Files\WorkBuddy\resources\app.asar.unpacked\cli\bin\native\job-object.d.ts      



[output truncated; full output: C:\Users\Admin\AppData\Local\Temp\dsh-subprocess-CYHbAB\dsh-subprocess-14880-1-b4d51bc20d79-stdout.log]

(Omitted 14204 bytes. Full formatted result stored at: C:\Users\Admin\AppData\Local\Temp\dsh-spill-AXJcmJ\session-39fcfab5a94a\48445c63a249-pwsh.txt. Use read with offset/limit, or grep this path to search within it.)
````

**Tool: `pwsh`**

```json
{
  "description": "Inspect workbuddy codebuddy and trae config dirs",
  "command": "$ErrorActionPreference='SilentlyContinue'\nforeach ($d in @(\"$env:USERPROFILE\\.workbuddy\", \"$env:USERPROFILE\\.codebuddy\", \"$env:USERPROFILE\\.trae-cn\")) {\n  Write-Output \"--- $d ---\"\n  Get-ChildItem $d -Force | Select-Object Mode, Length, Name | Format-Table -AutoSize\n}"
}
```

**Result**

```
--- C:\Users\Admin\.workbuddy ---

Mode   Length  Name                                              
----   ------  ----                                              
d-----         .migration-history                                
d-----         .workbuddy-sqlite-migrations                      
d-----         04080221-859e-45c9-b2f5-3442288cb5a1              
d-----         agent-cli-mcp-config                              
d-----         agent-cli-prompt-vars                             
d-----         app                                               
d-----         artifact-index                                    
d-----         audit-log                                         
d-----         binaries                                          
d-----         blobs                                             
d-----         cache                                             
d-----         changes-detail                                    
d-----         changes-index                                     
d-----         claw-state                                        
d-----         cli-env                                           
d-----         clipboard-images                                  
d-----         connectors                                        
d-----         connectors-marketplace-sources                    
d-----         diagnostics                                       
d-----         editor-sdk-sandbox-ws                             
d-----         extension-registry                                
d-----         extensions                                        
d-----         external-packages                                 
d-----         file-history                                      
d-----         file-tree-manifests                               
d-----         knowledge-upload-tmp                              
d-----         local_storage                                     
d-----         logs                                              
d-----         memory                                            
d-----         pending-telemetry                                 
d-----         plans                                             
d-----         plugins                                           
d-----         project-resources                                 
d-----         projects                                          
d-----         security                                          
d-----         sessions                                          
d-----         shell-snapshots                                   
d-----         skill-cloud-sync                                  
d-----         skills                                            
d-----         space-history                                     
d-----         storage                                           
d-----         todos                                             
d-----         traces                                            
d-----         unified-asset                                     
d-----         user-04080221-859e-45c9-b2f5-3442288cb5a1-personal
d-----         wbipc                                             
d-----         workspace                                         
-a---- 33      .editor-sdk-recent-port.json                      
-a---- 114     .legacy-localstorage-migration.done               
-a---- 270     .playwright-driver-node-reuse.done                
-a---- 67516   .skill-list-cache.json                            
-a---- 787     argv.json                                         
-a---- 36      device-id                                         
-a---- 36      device-id.machine                                 
-a---- 4096    edge-sync-mapping-v4.db                           
-a---- 32768   edge-sync-mapping-v4.db-shm                       
-a---- 1157752 edge-sync-mapping-v4.db-wal                       
-a---- 78      epoch-marker-11244.json                           
-a---- 77      epoch-marker-8784.json                            
-a---- 1141    failover.json                                     
-a---- 1141    failover.json.15776.tmp                           
-a---- 32      ioa-im-override.json                              
-a---- 336     keyblob                                           
-a---- 110     last-launch.json                                  
-a---- 64048   mcp-tool-list.json                                
-a---- 22      mcp.json                                          
-a---- 279     models.json                                       
-a---- 150     plugin-status-daily.json                          
-a---- 50      qimei-cache.json                                  
-a---- 24      session_fragment_repair_done520                   
-a---- 38277   settings.json                                     
-a---- 23      startup-seed-version.json                         
-a---- 587015  system-ca-bundle.pem                              
-a---- 5       tencent-docs-engine.port                          
-a---- 4214    usage-log.json                                    
-a---- 129     user-state.json                                   
-a---- 5971968 workbuddy.db                                      
-a---- 32768   workbuddy.db-shm                                  
-a---- 0       workbuddy.db-wal                                  


--- C:\Users\Admin\.codebuddy ---

Mode   Length Name       
----   ------ ----       
d-----        diagnostics
d-----        logs       
d-----        skills     


--- C:\Users\Admin\.trae-cn ---

Mode   Length Name                    
----   ------ ----                    
d-----        .thumbnails             
d-----        assistant               
d-----        attachments             
d-----        builtin                 
d-----        builtin_skills          
d-----        design_libraries        
d-----        extensions              
d-----        hub_event_cache         
d-----        mcps                    
d-----        memory                  
d-----        permission              
d-----        plugin-data             
d-----        plugins                 
d-----        skills                  
d-----        toolhost                
d-----        trae-browser-screenshots
d-----        work                    
d-----        worktrees               
-a---- 312    argv.json               
-a---- 18645  installed-plugins.json  
-a---- 712    plugin-config.json      
-a---- 206    skill-config.json       
-a---- 925    trae-jwt-token          


```

**Tool: `pwsh`**

```json
{
  "description": "Read WorkBuddy and Trae MCP configuration",
  "command": "$ErrorActionPreference='SilentlyContinue'\nWrite-Output '--- ~/.workbuddy/mcp.json ---'\nGet-Content \"$env:USERPROFILE\\.workbuddy\\mcp.json\" -Raw\nWrite-Output '--- ~/.trae-cn/mcps ---'\nGet-ChildItem \"$env:USERPROFILE\\.trae-cn\\mcps\" -Force | Select-Object Mode, Length, Name | Format-Table -AutoSize\nWrite-Output '--- trae mcps files ---'\nGet-ChildItem \"$env:USERPROFILE\\.trae-cn\\mcps\" -Recurse -File | Select-Object FullName, Length | Format-Table -AutoSize\nWrite-Output '--- trae skills ---'\nGet-ChildItem \"$env:USERPROFILE\\.trae-cn\\skills\",\"$env:USERPROFILE\\.trae-cn\\builtin_skills\" -ErrorAction SilentlyContinue | Select-Object Name | Format-Table -AutoSize"
}
```

**Result**

```
--- ~/.workbuddy/mcp.json ---
{
  "mcpServers": {}
}
--- ~/.trae-cn/mcps ---

Mode   Length Name                               
----   ------ ----                               
d-----        s_6a91014e08b62a7bce17773f-f780d452
d-----        s_6a9bd929d90cb15dd623c428-ad134597
d-----        s_6aa10f5dc69a102c45400c4f-0e6bdf84
d-----        s_6ab617a5216a85c82814ba6a-8a78b45e
d-----        s_6ab617a5216a85c82814ba6a-b48dfc7e
d-----        s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e
d-----        s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e
d-----        s_assetmind-master-5e684fb8        
d-----        s_assistant-6b0479b7               
d-----        s_PLC-5afcfc19                     
d-----        s_temp_20261029_01-4fc78392        
d-----        s_空压机运行数据-632ad80a                 


--- trae mcps files ---

FullName                                                                                                               
--------                                                                                                               
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\integrated_code_mode\SERVER_METADATA...
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\integrated_code_mode\tools\Exec.json   
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\mcp_Computer_Use\SERVER_METADATA.json  
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\mcp_Computer_Use\tools\click.json      
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\mcp_Computer_Use\tools\drag.json       
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\mcp_Computer_Use\tools\get_app_state...
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\mcp_Computer_Use\tools\launch_app.json 
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\mcp_Computer_Use\tools\list_apps.json  
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\mcp_Computer_Use\tools\perform_actio...
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\mcp_Computer_Use\tools\press_key.json  
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\mcp_Computer_Use\tools\resolve_recor...
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\mcp_Computer_Use\tools\scroll.json     
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\mcp_Computer_Use\tools\select_text.json
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\mcp_Computer_Use\tools\set_value.json  
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\mcp_Computer_Use\tools\type_text.json  
C:\Users\Admin\.trae-cn\mcps\s_6a91014e08b62a7bce17773f-f780d452\solo_work_lite\mcp_Computer_Use\tools\verify_record...
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\integrated_code_mode\SERVER_METADATA...
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\integrated_code_mode\tools\Exec.json   
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\mcp_Computer_Use\SERVER_METADATA.json  
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\mcp_Computer_Use\tools\click.json      
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\mcp_Computer_Use\tools\drag.json       
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\mcp_Computer_Use\tools\get_app_state...
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\mcp_Computer_Use\tools\launch_app.json 
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\mcp_Computer_Use\tools\list_apps.json  
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\mcp_Computer_Use\tools\perform_actio...
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\mcp_Computer_Use\tools\press_key.json  
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\mcp_Computer_Use\tools\resolve_recor...
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\mcp_Computer_Use\tools\scroll.json     
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\mcp_Computer_Use\tools\select_text.json
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\mcp_Computer_Use\tools\set_value.json  
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\mcp_Computer_Use\tools\type_text.json  
C:\Users\Admin\.trae-cn\mcps\s_6a9bd929d90cb15dd623c428-ad134597\solo_work_lite\mcp_Computer_Use\tools\verify_record...
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\integrated_code_mode\SERVER_METADATA...
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\integrated_code_mode\tools\Exec.json   
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\mcp_Computer_Use\SERVER_METADATA.json  
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\mcp_Computer_Use\tools\click.json      
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\mcp_Computer_Use\tools\drag.json       
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\mcp_Computer_Use\tools\get_app_state...
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\mcp_Computer_Use\tools\launch_app.json 
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\mcp_Computer_Use\tools\list_apps.json  
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\mcp_Computer_Use\tools\perform_actio...
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\mcp_Computer_Use\tools\press_key.json  
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\mcp_Computer_Use\tools\resolve_recor...
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\mcp_Computer_Use\tools\scroll.json     
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\mcp_Computer_Use\tools\select_text.json
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\mcp_Computer_Use\tools\set_value.json  
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\mcp_Computer_Use\tools\type_text.json  
C:\Users\Admin\.trae-cn\mcps\s_6aa10f5dc69a102c45400c4f-0e6bdf84\solo_work_lite\mcp_Computer_Use\tools\verify_record...
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\integrated_code_mode\SERVER_METADATA.json
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\integrated_code_mode\tools\Exec.json     
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\mcp_Computer_Use\SERVER_METADATA.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\mcp_Computer_Use\tools\click.json        
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\mcp_Computer_Use\tools\drag.json         
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\mcp_Computer_Use\tools\get_app_state.json
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\mcp_Computer_Use\tools\launch_app.json   
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\mcp_Computer_Use\tools\list_apps.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\mcp_Computer_Use\tools\perform_action....
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\mcp_Computer_Use\tools\press_key.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\mcp_Computer_Use\tools\resolve_recorde...
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\mcp_Computer_Use\tools\scroll.json       
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\mcp_Computer_Use\tools\select_text.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\mcp_Computer_Use\tools\set_value.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\mcp_Computer_Use\tools\type_text.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-8a78b45e\computer_use\mcp_Computer_Use\tools\verify_recorded...
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\integrated_code_mode\SERVER_METADATA.json
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\integrated_code_mode\tools\Exec.json     
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\mcp_Computer_Use\SERVER_METADATA.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\mcp_Computer_Use\tools\click.json        
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\mcp_Computer_Use\tools\drag.json         
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\mcp_Computer_Use\tools\get_app_state.json
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\mcp_Computer_Use\tools\launch_app.json   
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\mcp_Computer_Use\tools\list_apps.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\mcp_Computer_Use\tools\perform_action....
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\mcp_Computer_Use\tools\press_key.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\mcp_Computer_Use\tools\resolve_recorde...
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\mcp_Computer_Use\tools\scroll.json       
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\mcp_Computer_Use\tools\select_text.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\mcp_Computer_Use\tools\set_value.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\mcp_Computer_Use\tools\type_text.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\computer_use\mcp_Computer_Use\tools\verify_recorded...
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\integrated_code_mode\SERVER_METADATA...
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\integrated_code_mode\tools\Exec.json   
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\mcp_Computer_Use\SERVER_METADATA.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\mcp_Computer_Use\tools\click.json      
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\mcp_Computer_Use\tools\drag.json       
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\mcp_Computer_Use\tools\get_app_state...
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\mcp_Computer_Use\tools\launch_app.json 
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\mcp_Computer_Use\tools\list_apps.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\mcp_Computer_Use\tools\perform_actio...
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\mcp_Computer_Use\tools\press_key.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\mcp_Computer_Use\tools\resolve_recor...
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\mcp_Computer_Use\tools\scroll.json     
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\mcp_Computer_Use\tools\select_text.json
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\mcp_Computer_Use\tools\set_value.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\mcp_Computer_Use\tools\type_text.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab617a5216a85c82814ba6a-b48dfc7e\solo_work_lite\mcp_Computer_Use\tools\verify_record...
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\integrated_code_mode\SERVER_METADATA.json
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\integrated_code_mode\tools\Exec.json     
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\mcp_Computer_Use\SERVER_METADATA.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\mcp_Computer_Use\tools\click.json        
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\mcp_Computer_Use\tools\drag.json         
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\mcp_Computer_Use\tools\get_app_state.json
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\mcp_Computer_Use\tools\launch_app.json   
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\mcp_Computer_Use\tools\list_apps.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\mcp_Computer_Use\tools\perform_action....
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\mcp_Computer_Use\tools\press_key.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\mcp_Computer_Use\tools\resolve_recorde...
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\mcp_Computer_Use\tools\scroll.json       
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\mcp_Computer_Use\tools\select_text.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\mcp_Computer_Use\tools\set_value.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\mcp_Computer_Use\tools\type_text.json    
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\computer_use\mcp_Computer_Use\tools\verify_recorded...
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\integrated_code_mode\SERVER_METADATA...
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\integrated_code_mode\tools\Exec.json   
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\mcp_Computer_Use\SERVER_METADATA.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\mcp_Computer_Use\tools\click.json      
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\mcp_Computer_Use\tools\drag.json       
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\mcp_Computer_Use\tools\get_app_state...
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\mcp_Computer_Use\tools\launch_app.json 
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\mcp_Computer_Use\tools\list_apps.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\mcp_Computer_Use\tools\perform_actio...
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\mcp_Computer_Use\tools\press_key.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\mcp_Computer_Use\tools\resolve_recor...
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\mcp_Computer_Use\tools\scroll.json     
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\mcp_Computer_Use\tools\select_text.json
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\mcp_Computer_Use\tools\set_value.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\mcp_Computer_Use\tools\type_text.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab8ef8ee57df4b4ac6c9031-e8d4d89e\solo_work_lite\mcp_Computer_Use\tools\verify_record...
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\integrated_code_mode\SERVER_METADATA...
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\integrated_code_mode\tools\Exec.json   
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\mcp_Computer_Use\SERVER_METADATA.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\mcp_Computer_Use\tools\click.json      
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\mcp_Computer_Use\tools\drag.json       
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\mcp_Computer_Use\tools\get_app_state...
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\mcp_Computer_Use\tools\launch_app.json 
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\mcp_Computer_Use\tools\list_apps.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\mcp_Computer_Use\tools\perform_actio...
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\mcp_Computer_Use\tools\press_key.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\mcp_Computer_Use\tools\resolve_recor...
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\mcp_Computer_Use\tools\scroll.json     
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\mcp_Computer_Use\tools\select_text.json
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\mcp_Computer_Use\tools\set_value.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\mcp_Computer_Use\tools\type_text.json  
C:\Users\Admin\.trae-cn\mcps\s_6ab8f3e1e57df4b4ac6c9225-d6fdc58e\solo_work_lite\mcp_Computer_Use\tools\verify_record...
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\integrated_code_mode\SERVER_METADATA.json         
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\integrated_code_mode\tools\Exec.json              
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\SERVER_METADATA.json             
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\tools\click.json                 
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\tools\drag.json                  
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\tools\get_app_state.json         
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\tools\grounding.json             
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\tools\launch_app.json            
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\tools\list_apps.json             
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\tools\perform_action.json        
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\tools\press_key.json             
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\tools\resolve_recorded_step.json 
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\tools\scroll.json                
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\tools\select_text.json           
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\tools\set_value.json             
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\tools\type_text.json             
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_Computer_Use\tools\verify_recorded_step.json  
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_plugin_deployment_deployment\SERVER_METADAT...
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\browser_use\mcp_plugin_deployment_deployment\tools\show_dep...
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\SERVER_METADATA.json               
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_click.json           
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_console_messages.json
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_evaluate.json        
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_get_attribute.json   
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_handle_dialog.json   
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_hover.json           
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_lock.json            
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_navigate.json        
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_navigate_back.json   
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_network_requests.json
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_press_key.json       
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_scroll.json          
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_select_option.json   
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_snapshot.json        
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_tabs.json            
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_take_screenshot.json 
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_type.json            
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_unlock.json          
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_waiting_for_user_i...
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\integrated_browser\tools\browser_wait_for.json        
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\mcp_Computer_Use\SERVER_METADATA.json                 
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\mcp_Computer_Use\tools\click.json                     
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\mcp_Computer_Use\tools\drag.json                      
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\mcp_Computer_Use\tools\get_app_state.json             
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\mcp_Computer_Use\tools\launch_app.json                
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\mcp_Computer_Use\tools\list_apps.json                 
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\mcp_Computer_Use\tools\perform_action.json            
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\mcp_Computer_Use\tools\press_key.json                 
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\mcp_Computer_Use\tools\resolve_recorded_step.json     
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\mcp_Computer_Use\tools\scroll.json                    
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\mcp_Computer_Use\tools\select_text.json               
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\mcp_Computer_Use\tools\set_value.json                 
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\mcp_Computer_Use\tools\type_text.json                 
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\Explore\mcp_Computer_Use\tools\verify_recorded_step.json      
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_agent\integrated_code_mode\SERVER_METADATA.json          
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_agent\integrated_code_mode\tools\Exec.json               
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_agent\integrated_default\SERVER_METADATA.json            
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_agent\integrated_default\tools\GenerateImage.json        
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_agent\integrated_default\tools\GenerateVideo.json        
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_agent\integrated_default\tools\PureShowWidget.json       
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_agent\integrated_default\tools\RequestAuthorization.json 
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_agent\integrated_default\tools\Schedule.json             
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\integrated_code_mode\SERVER_METADATA.json      
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\integrated_code_mode\tools\Exec.json           
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\mcp_Computer_Use\SERVER_METADATA.json          
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\mcp_Computer_Use\tools\click.json              
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\mcp_Computer_Use\tools\drag.json               
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\mcp_Computer_Use\tools\get_app_state.json      
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\mcp_Computer_Use\tools\launch_app.json         
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\mcp_Computer_Use\tools\list_apps.json          
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\mcp_Computer_Use\tools\perform_action.json     
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\mcp_Computer_Use\tools\press_key.json          
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\mcp_Computer_Use\tools\resolve_recorded_step...
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\mcp_Computer_Use\tools\scroll.json             
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\mcp_Computer_Use\tools\select_text.json        
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\mcp_Computer_Use\tools\set_value.json          
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\mcp_Computer_Use\tools\type_text.json          
C:\Users\Admin\.trae-cn\mcps\s_assetmind-master-5e684fb8\solo_work_lite\mcp_Computer_Use\tools\verify_recorded_step....
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\assistant\mcp_Computer_Use\SERVER_METADATA.json                      
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\assistant\mcp_Computer_Use\tools\click.json                          
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\assistant\mcp_Computer_Use\tools\drag.json                           
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\assistant\mcp_Computer_Use\tools\get_app_state.json                  
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\assistant\mcp_Computer_Use\tools\launch_app.json                     
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\assistant\mcp_Computer_Use\tools\list_apps.json                      
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\assistant\mcp_Computer_Use\tools\perform_action.json                 
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\assistant\mcp_Computer_Use\tools\press_key.json                      
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\assistant\mcp_Computer_Use\tools\resolve_recorded_step.json          
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\assistant\mcp_Computer_Use\tools\scroll.json                         
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\assistant\mcp_Computer_Use\tools\select_text.json                    
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\assistant\mcp_Computer_Use\tools\set_value.json                      
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\assistant\mcp_Computer_Use\tools\type_text.json                      
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\assistant\mcp_Computer_Use\tools\verify_recorded_step.json           
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\general_purpose_task\mcp_Computer_Use\SERVER_METADATA.json           
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\general_purpose_task\mcp_Computer_Use\tools\click.json               
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\general_purpose_task\mcp_Computer_Use\tools\drag.json                
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\general_purpose_task\mcp_Computer_Use\tools\get_app_state.json       
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\general_purpose_task\mcp_Computer_Use\tools\launch_app.json          
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\general_purpose_task\mcp_Computer_Use\tools\list_apps.json           
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\general_purpose_task\mcp_Computer_Use\tools\perform_action.json      
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\general_purpose_task\mcp_Computer_Use\tools\press_key.json           
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\general_purpose_task\mcp_Computer_Use\tools\resolve_recorded_step....
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\general_purpose_task\mcp_Computer_Use\tools\scroll.json              
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\general_purpose_task\mcp_Computer_Use\tools\select_text.json         
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\general_purpose_task\mcp_Computer_Use\tools\set_value.json           
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\general_purpose_task\mcp_Computer_Use\tools\type_text.json           
C:\Users\Admin\.trae-cn\mcps\s_assistant-6b0479b7\general_purpose_task\mcp_Computer_Use\tools\verify_recorded_step.json
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\integrated_code_mode\SERVER_METADATA.json                     
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\integrated_code_mode\tools\Exec.json                          
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\mcp_Computer_Use\SERVER_METADATA.json                         
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\mcp_Computer_Use\tools\click.json                             
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\mcp_Computer_Use\tools\drag.json                              
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\mcp_Computer_Use\tools\get_app_state.json                     
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\mcp_Computer_Use\tools\launch_app.json                        
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\mcp_Computer_Use\tools\list_apps.json                         
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\mcp_Computer_Use\tools\perform_action.json                    
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\mcp_Computer_Use\tools\press_key.json                         
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\mcp_Computer_Use\tools\resolve_recorded_step.json             
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\mcp_Computer_Use\tools\scroll.json                            
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\mcp_Computer_Use\tools\select_text.json                       
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\mcp_Computer_Use\tools\set_value.json                         
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\mcp_Computer_Use\tools\type_text.json                         
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\computer_use\mcp_Computer_Use\tools\verify_recorded_step.json              
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\integrated_code_mode\SERVER_METADATA.json                   
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\integrated_code_mode\tools\Exec.json                        
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\mcp_Computer_Use\SERVER_METADATA.json                       
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\mcp_Computer_Use\tools\click.json                           
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\mcp_Computer_Use\tools\drag.json                            
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\mcp_Computer_Use\tools\get_app_state.json                   
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\mcp_Computer_Use\tools\launch_app.json                      
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\mcp_Computer_Use\tools\list_apps.json                       
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\mcp_Computer_Use\tools\perform_action.json                  
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\mcp_Computer_Use\tools\press_key.json                       
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\mcp_Computer_Use\tools\resolve_recorded_step.json           
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\mcp_Computer_Use\tools\scroll.json                          
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\mcp_Computer_Use\tools\select_text.json                     
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\mcp_Computer_Use\tools\set_value.json                       
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\mcp_Computer_Use\tools\type_text.json                       
C:\Users\Admin\.trae-cn\mcps\s_PLC-5afcfc19\solo_work_lite\mcp_Computer_Use\tools\verify_recorded_step.json            
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\SERVER_METADATA.json             
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\tools\click.json                 
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\tools\drag.json                  
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\tools\get_app_state.json         
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\tools\grounding.json             
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\tools\launch_app.json            
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\tools\list_apps.json             
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\tools\perform_action.json        
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\tools\press_key.json             
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\tools\resolve_recorded_step.json 
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\tools\scroll.json                
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\tools\select_text.json           
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\tools\set_value.json             
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\tools\type_text.json             
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_Computer_Use\tools\verify_recorded_step.json  
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_plugin_deployment_deployment\SERVER_METADAT...
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\browser_use\mcp_plugin_deployment_deployment\tools\show_dep...
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\integrated_code_mode\SERVER_METADATA.json          
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\integrated_code_mode\tools\Exec.json               
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\integrated_default\SERVER_METADATA.json            
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\integrated_default\tools\GenerateImage.json        
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\integrated_default\tools\GenerateVideo.json        
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\integrated_default\tools\PureShowWidget.json       
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\integrated_default\tools\RequestAuthorization.json 
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\integrated_default\tools\Schedule.json             
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\SERVER_METADATA.json              
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\tools\click.json                  
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\tools\drag.json                   
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\tools\get_app_state.json          
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\tools\grounding.json              
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\tools\launch_app.json             
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\tools\list_apps.json              
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\tools\perform_action.json         
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\tools\press_key.json              
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\tools\resolve_recorded_step.json  
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\tools\scroll.json                 
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\tools\select_text.json            
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\tools\set_value.json              
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\tools\type_text.json              
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_Computer_Use\tools\verify_recorded_step.json   
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_plugin_deployment_deployment\SERVER_METADATA...
C:\Users\Admin\.trae-cn\mcps\s_temp_20261029_01-4fc78392\solo_agent\mcp_plugin_deployment_deployment\tools\show_depl...
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\SERVER_METADATA.json                      
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\tools\click.json                          
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\tools\drag.json                           
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\tools\get_app_state.json                  
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\tools\grounding.json                      
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\tools\launch_app.json                     
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\tools\list_apps.json                      
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\tools\perform_action.json                 
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\tools\press_key.json                      
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\tools\resolve_recorded_step.json          
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\tools\scroll.json                         
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\tools\select_text.json                    
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\tools\set_value.json                      
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\tools\type_text.json                      
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_Computer_Use\tools\verify_recorded_step.json           
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_plugin_deployment_deployment\SERVER_METADATA.json      
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\browser_use\mcp_plugin_deployment_deployment\tools\show_deployment_c...
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\solo_agent\integrated_code_mode\SERVER_METADATA.json                   
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\solo_agent\integrated_code_mode\tools\Exec.json                        
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\solo_agent\integrated_default\SERVER_METADATA.json                     
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\solo_agent\integrated_default\tools\GenerateImage.json                 
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\solo_agent\integrated_default\tools\GenerateVideo.json                 
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\solo_agent\integrated_default\tools\PureShowWidget.json                
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\solo_agent\integrated_default\tools\RequestAuthorization.json          
C:\Users\Admin\.trae-cn\mcps\s_空压机运行数据-632ad80a\solo_agent\integrated_default\tools\Schedule.json                      


--- trae skills ---

Name                  
----                  
tabbit                
TRAE-code-review      
TRAE-debugger         
TRAE-generate-mini-app
TRAE-security-review  
_shared               


```

**Tool: `pwsh`**

```json
{
  "description": "Check codebuddy CLI entry and PATH shims",
  "command": "$ErrorActionPreference='SilentlyContinue'\nWrite-Output '--- codebuddy file ---'\nGet-Content 'D:\\Program Files\\WorkBuddy\\resources\\app.asar.unpacked\\cli\\bin\\codebuddy' -Raw\nWrite-Output '--- PATH search ---'\nGet-Command codebuddy,trae-cn -ErrorAction SilentlyContinue | Select-Object Name, CommandType, Source | Format-Table -AutoSize\nWrite-Output '--- npm global shims ---'\nGet-ChildItem \"$env:APPDATA\\npm\" -Filter *buddy* | Select-Object Name | Format-Table -AutoSize"
}
```

**Result**

```
--- codebuddy file ---
#!/usr/bin/env node

// Only opt-in profiling loads the collector; ordinary startup performs no I/O.
if (process.argv[2]?.startsWith('--startup-prof') || process.env.CODEBUDDY_STARTUP_PROFILE === '1') {
    const origin = performance.now();
    const epoch = Date.now();
    const runtimeUptimeAtEntryMs = process.uptime() * 1000;
    try {
        require('./startup-profile.cjs').bootstrap({ origin, epoch, runtimeUptimeAtEntryMs });
    } catch (error) {
        process.stderr.write(`[startup-profile] ${error.message}\n`);
        process.exit(1);
    }
}

// Suppress Node.js DEP0040 (punycode) deprecation warning triggered by dependencies
const originalEmit = process.emit;
process.emit = function (name, data, ...args) {
    if (name === 'warning' && data && data.name === 'DeprecationWarning' && data.code === 'DEP0040') {
        return false;
    }
    return originalEmit.call(process, name, data, ...args);
};

// 璁板綍鐪熸鐨勮繘绋嬪惎鍔ㄦ椂闂达紙鍦ㄤ换浣曟ā鍧楀姞杞戒箣鍓嶏級
global.__CODEBUDDY_PROCESS_START_TIME__ = Date.now();

// Exit early if on an older version of Node.js (< 18.20.8)
const minNode = '18.20.8';

/**
 * 鍚姩鏃╂湡鏂囨锛堝 Node 鐗堟湰杩囨棫鎶ラ敊锛夌敤鐨勪骇鍝佸悕銆?
 * 瀹氬埗鍖咃紙鍚?customization.json锛変紭鍏堢敤 branding.cliName锛屽叾娆?productName锛?
 * 瀹樻柟鍖?/ 鏈厤缃椂鍥為€€瀹樻柟鍚嶃€傛噿鍔犺浇锛氬彧鍦ㄧ増鏈鏌ュけ璐ワ紙鍗冲皢閫€鍑猴級鏃惰鏂囦欢锛?
 * 涓嶈繘鍏ユ甯稿惎鍔ㄨ矾寰勭殑寮€閿€銆?
 */
function resolveProductCliName() {
    try {
        const custom = require('../customization.json');
        const branding = custom && typeof custom === 'object' && custom.branding;
        const name = branding && (branding.cliName || branding.productName);
        if (typeof name === 'string' && name) {
            return name;
        }
    } catch (_e) {
        // 瀹樻柟鍖呮棤 customization.json锛坒iles 鐧藉悕鍗曞凡鎺掗櫎锛夛紝鎴栨枃浠剁己澶?闈炴硶 鈫?鍥為€€瀹樻柟鍚?
    }
    return 'CodeBuddy Code';
}

function compareVersions(current, required) {
    // Extract numeric version parts, ignoring pre-release identifiers (e.g., '14.19.0-rc.0' -> '14.19.0')
    const currentVersion = current.split('-')[0];
    const currentParts = currentVersion.split('.').map(Number);
    const requiredParts = required.split('.').map(Number);

    // If version format is invalid (e.g., less than 3 parts or contains NaN), skip check
    if (currentParts.length < 3 || currentParts.some(isNaN)) {
        return 0; // Treat as passing the check
    }

    for (let i = 0; i < 3; i++) {
        const curr = currentParts[i] || 0;
        const req = requiredParts[i] || 0;
        if (curr < req) return -1;
        if (curr > req) return 1;
    }
    return 0;
}

if (compareVersions(process.versions.node, minNode) < 0) {
    // eslint-disable-next-line no-console
    console.error(
        '\n' +
        `${resolveProductCliName()} requires Node.js v${minNode} or newer.\n` +
        `You are running Node.js v${process.versions.node}.\n` +
        'Please upgrade Node.js: https://nodejs.org/en/download/\n',
    );
    process.exit(1);
}

require('events').EventEmitter.defaultMaxListeners = 50;

// Enable V8 compile cache so the large bundle's parse/compile cost (~130ms for the
// ~16MB TUI bundle) is paid only on the first run. Subsequent starts reuse the cached
// bytecode, cutting bundle load time by ~37% (measured ~400ms -> ~254ms).
//
// `module.enableCompileCache` is available on Node.js >= 22.8.0. On older runtimes the
// API is absent, so we guard it and silently skip (no extra dependency, no behavior change).
//
// Set CODEBUDDY_DISABLE_COMPILE_CACHE=1 to opt out (e.g. for troubleshooting a suspected
// stale-cache issue, or on read-only filesystems where writing the cache is undesirable).
if (process.env.CODEBUDDY_DISABLE_COMPILE_CACHE !== '1') {
    try {
        const { enableCompileCache, getCompileCacheDir, constants } = require('module');

        if (typeof enableCompileCache === 'function') {
            // No directory argument => Node picks a per-user temp location keyed by the
            // module's mtime + Node version, so a stale cache after an upgrade is invalidated.
            const cacheRet = enableCompileCache();

            if (process.env.CODEBUDDY_COMPILE_CACHE_DEBUG === '1') {
                console.log('compileCacheInfo', cacheRet);
            }
        }
    } catch (_e) {
        // Compile cache is a pure optimization; never let it block startup.
    }
}

// windows鏁版嵁
// 涔嬪墠
// 8.12s + 8.41s + 8.06s + 8.45s + 8.15s
// v8cache 鐑惎鍔?
// 6.97s + 7.32s + 7.14s + 7.15s + 7.34s
// v8cache 鍐峰惎鍔?
// 10.2s + 9.48s + 8.96s

// Fast path for --version / -v: print version and exit before loading any bundle.
// This avoids the full DI container initialization (~150 components), network requests,
// and stdin reads that can cause multi-second startup delays on first install.
{
    const args = process.argv.slice(2);
    const hasVersionFlag = args.includes('--version') || args.includes('-v');
    // Only apply fast path when no positional sub-command is present
    // (e.g. "cbc mcp add -v somevalue" should NOT be treated as a version request)
    const hasSubCommand = args.some(a => !a.startsWith('-'));
    if (hasVersionFlag && !hasSubCommand) {
        try {
            const pkg = require('../package.json');
            const version = (pkg && pkg.publishConfig && pkg.publishConfig.customPackage && pkg.publishConfig.customPackage.version)
                || (pkg && pkg.version)
                || 'unknown';
            // eslint-disable-next-line no-console
            console.log(version);
        } catch (_e) {
            // eslint-disable-next-line no-console
            console.log('unknown');
        }
        process.exit(0);
    }
}

// 瀹夸富锛圕odeBuddy Desktop锛夊彧闇€ daemon 鏄惁鍦ㄨ窇涓?endpoint 鏃剁殑蹇矾寰勶細涓嶅姞杞?bundle銆?
// 浠呭湪璋冪敤鏂逛负杩欎竴娆¤皟鐢ㄦ樉寮忚缃?CODEBUDDY_DAEMON_STATUS_BRIEF=1 鏃剁敓鏁堬紱鏃犳硶绛変环鍒ゅ畾鏃跺洖閫€瀹屾暣璺緞銆?
if (process.env.CODEBUDDY_DAEMON_STATUS_BRIEF === '1'
    && process.argv.length === 4 && process.argv[2] === 'daemon' && process.argv[3] === 'status') {
    const brief = require('./daemon-status-brief.cjs').readBriefDaemonStatus(__dirname);
    if (brief) {
        // eslint-disable-next-line no-console
        console.log(JSON.stringify(brief, null, 2));
        process.exit(0);
    }
}

// 娉ㄥ叆浜у搧鐗堟湰鍙峰埌 env锛屼緵涓嬫父 @genie/product ProductManager.getCacheKey() 鍋氱増鏈殧绂汇€?
// 鏀惧湪 fast-path 涔嬪悗锛歠ast-path 鐩存帴 process.exit(0) 涓嶈繘 bundle锛屾棤闇€姝?env锛?
// 鎶婂紑閿€鐣欑粰鐪熸杩?bundle 鐨勮矾寰勶紙鐩稿 ~254ms 鐨?bundle 鍔犺浇锛宺equire pkg.json 鐨?~0.6ms 鍙拷鐣ワ紱
// 鑰屼笖 fast-path 鍛戒腑鏃跺叾瀹炲凡缁?require 杩?pkg.json锛岃繖閲岃蛋 require.cache 鍛戒腑涔熶笉浼氶噸鏂拌В鏋愶級銆?
// 蹇呴』鏃╀簬涓嬫柟 require('../dist/codebuddy*') 鈥斺€?鍚﹀垯 ProductManager 鍦?@PostConstruct 鍚屾
// loadFromCache 鏃朵細璇讳笉鍒?CLIENT_INFO_PRODUCT_VERSION锛岄€€鍒版棤鐗堟湰鍙风殑鍏煎 key
// 锛圕odeBuddy-Product-Cache锛夛紝璺ㄧ増鏈崌绾ф椂鏃?schema 瀛楁灏变細閫氳繃 _stableConfiguration 姹℃煋
// 鏂扮増鏈殑鍚堝苟 base銆?
// 涓嶈鐩栧閮ㄥ凡璁剧疆鐨勫€硷紙渚嬪鐖惰繘绋嬮€氳繃 spawn env 娉ㄥ叆锛夛紝浼樺厛绾х埗杩涚▼ > 鏈厹搴曘€?
if (!process.env.CLIENT_INFO_PRODUCT_VERSION) {
    try {
        const pkg = require('../package.json');
        // 涓庝笂鏂?fast-path锛?-version 鍒嗘敮锛夌殑鍙栧€奸€昏緫淇濇寔涓€鑷达細
        // 鍙戝竷浜х墿鐨勭増鏈彿鍦?publishConfig.customPackage.version 閲岋紝寮€鍙戞€?fallback 鍒?pkg.version銆?
        const version = (pkg && pkg.publishConfig && pkg.publishConfig.customPackage && pkg.publishConfig.customPackage.version)
            || (pkg && pkg.version);
        if (version) {
            process.env.CLIENT_INFO_PRODUCT_VERSION = version;
        }
    } catch (_e) {
        // 鎷夸笉鍒扮増鏈彿鏄潪鑷村懡鐨勶紱缁х画鍚姩锛宑ache 閫€鍥炲吋瀹?key锛堜笌鏈惎鐢ㄧ増鏈殧绂诲墠琛屼负涓€鑷达級銆?
    }
}

// Route to headless bundle when TUI is not needed
const args = process.argv.slice(2);
// 瀹夸富杩涚▼鏄惧紡澹版槑"鎴戜笉闇€瑕?TUI"鐨?env 閫氶亾銆俛rgv 鍒ゅ畾闅句互绌蜂妇鏃?TUI 鍦烘櫙
// 锛堜緥濡?WorkBuddy 閫氳繃 workbuddy-server 鐢?`--serve` 璧?sidecar銆佺敤 `--prewarm`
// 璧烽鐑睜锛岄兘涓嶆槸浜や簰 TUI锛夛紝argv 閲屽啀琛?flag 浼氳窡鐪熷疄鎵ц绛栫暐鑰﹀悎銆傛敼鐢卞涓?
// 鍦?spawn cbc 鍓嶈缃?`CODEBUDDY_FORCE_HEADLESS_BUNDLE=1`锛岃矾鐢辩洿鎺ュ懡涓?headless
// bundle锛岃涔夋竻鏅颁笖涓?CLI flag 瑙ｈ€︺€傚彇鍊?`1` / `true` 瑙嗕负鐪燂紝鍏跺畠鍊煎拷鐣ャ€?
const forceHeadlessEnv = String(process.env.CODEBUDDY_FORCE_HEADLESS_BUNDLE ?? '').toLowerCase();
const forceHeadless = forceHeadlessEnv === '1' || forceHeadlessEnv === 'true';
// WorkBuddy 涓撳睘绮剧畝 bundle 鍒嗘祦閫氶亾锛堜笌 headless 鍚屾 env 璇箟锛夈€傚涓?
// 锛坵orkbuddy-server 璧?sidecar / prewarm锛夊湪 spawn cbc 鍓嶈
// `CODEBUDDY_FORCE_LITE_WB_BUNDLE=1`锛岀洿鎺ュ懡涓?codebuddy-lite-wb.js鈥斺€斿畠鍦?
// headless 鍩虹涓婅繘涓€姝ュ墧闄?wb 缁撴瀯鎬т笉鐢ㄧ殑妗讹紙TUI 瑙嗗浘 / lsp / update /
// record-replay / channel 绛夛級锛屽喎鍚姩鍐呭瓨涓?parse/compile 鏇翠綆銆?
// 浼樺厛绾ч珮浜?headless锛涗骇鐗╃己澶辨椂鎸?lite-wb 鈫?headless 鈫?full 閫愮骇鍥為€€銆?
const forceLiteWbEnv = String(process.env.CODEBUDDY_FORCE_LITE_WB_BUNDLE ?? '').toLowerCase();
const forceLiteWb = forceLiteWbEnv === '1' || forceLiteWbEnv === 'true';
const isHeadless = forceHeadless
    || forceLiteWb
    || args.includes('--print') || args.includes('-p')
    || args.includes('--acp')
    || args.includes('--a2a')
    || args.some(a => a === '--input-format' || a.startsWith('--input-format='))
    || args.some(a => a === '--output-format' || a.startsWith('--output-format='))
    || args.includes('--version') || args.includes('-v')
    || args.includes('--help') || args.includes('-h') || args.includes('help')
    // Daemon and background session commands
    || args[0] === 'daemon'
    || ['ps', 'logs', 'attach', 'kill'].includes(args[0])
    || args.includes('--bg') || args.includes('--background');

// 浼氳瘽鍘嗗彶 30 澶╂竻鐞嗗彧瀵逛氦浜掑紡 CLI锛圱UI / `--serve` Web UI / `codebuddy cleanup`锛夌己鐪佸紑鍚紱
// headless / lite-wb / `--prewarm` 寰呭懡杩涚▼鐢卞涓绘垨鑴氭湰椹卞姩锛屽唴鏍哥己鐪佸叧闂紙issue #145446锛夈€?
// 鎸夎矾鐢辨剰鍥捐€岄潪瀹為檯鍔犺浇鐨勪骇鐗╁垽瀹氾紝headless 浜х墿缂哄け鍥為€€ TUI bundle 鏃朵篃涓嶄細寮€鍚€?
// `||=` 淇濈暀鏄惧紡闈炵┖鍊笺€?
if (!isHeadless && !args.includes('--prewarm')) {
    process.env.CODEBUDDY_SESSION_HISTORY_CLEANUP ||= '1';
}

// Join the host Job before evaluating any application bundle.
if (process.platform === 'win32') {
    require('./no-orphans.cjs').install();
}

// issue #11961锛歯pm/yarn/pnpm/bun 瑁呮硶涓?`install -g` 浼氬師鍦拌鐩栧悓涓€ install root
// 鐨?dist/*锛岀牳鍒拌繍琛屼腑鐨?cbc 杩涚▼鈥斺€斿寘鎷?*鑷繁**锛堝崌绾у畬杩樻病閫€鍑哄墠瑙﹀彂鐨?
// lazy chunk 鍔犺浇浼?ENOENT / hash 涓嶅尮閰嶏級銆?
//
// 鎸?global 闅愯棌鏂规硶锛氭簮鐮侀噷 `updateViaPackageManager` spawn `npm install -g` 鍓嶄細
// **await** 璋冪敤瀹冿紝鎶婂綋鍓?bundle 鍙樹綋瀵瑰簲鐨?lazy chunk 鐩綍**褰撳墠鐗堟湰**瑁呰浇杩?
// Node.js 妯″潡 cache鈥斺€斾竴鏃﹀悓涓€璺緞 / URL 璧拌繃涓€娆?loader 鍏ㄦ祦绋嬶紝鍚庣画鍚?key 鍔犺浇
// 瀹屽叏璺宠繃 stat + 鐩存帴杩斿洖 cached module锛圢ode 24 浜叉祴 CJS `require()` 涓?ESM
// `import()` 閮芥槸姝よ涔夛級锛涚鐩樿鐩?/ 鍒犻櫎瀵规湰杩涚▼鍚庣画鍔犺浇鏃犲奖鍝嶃€?
//
// **鍙姞杞?鏈?bundle 鐗堟湰"瀵瑰簲鐨?chunks**锛?
// 鏋勫缓鏃?`scripts/lazy-manifest.mjs` 浼氬湪姣忎釜鍙樹綋鐨?lazy 鐩綍涓嬪啓涓€浠?
// `manifest.json`锛堢粨鏋勶細`{ "lazy_files": ["<id>.<hash>.js", ...] }`锛夆€斺€旂敱浜?rspack
// 浜х墿 lazy chunk 宸插甫 `[contenthash]`锛屼笉鍚岀増鏈枃浠跺悕澶╃劧鍞竴銆?
// 鍙姞杞?manifest 閲屽垪鍑虹殑鏂囦欢鐨勬牳蹇冨姩鏈猴細**骞跺彂澶?cbc 鍦烘櫙**鈥斺€斿悓 install root 涓嬪彟
// 涓€涓?cbc 宸茬粡璺?`install -g` 瀹屾垚骞舵妸 lazy/ 鐩綍鎹㈡垚鏂扮増鏈?chunks 鏃讹紝鏈繘绋嬭嫢
// 璧?readdir 鍏ㄥ姞杞斤紝浼氭妸澶栨潵鐗堟湰鐨?chunks锛堝綋鍓?bundle 寮曠敤涓嶅埌锛夊姞杩?require.cache
// 閫犳垚妯″潡鍥炬薄鏌撱€傚熀浜?manifest 鍔犺浇鍒欏彧鍏冲績鑷繁鐗堟湰鐨勯偅鎵规枃浠讹紝鍗充娇宸茶纾佺洏鏇挎崲鎺?
// 锛堟枃浠朵笉澶嶅瓨鍦級涔熷彧鏄?require 鎶ラ敊闈欓粯璺宠繃锛屼笉浼氭媺閿欑増鏈€?
//
// **manifest 璇诲彇澶辫触鍏滃簳**锛氳€佺増鏈骇鐗╂病鍐欒繃 manifest銆丣SON 瑙ｆ瀽澶辫触鎴栬鍙栧紓甯?
// 鏃讹紝鍥為€€鍒?readdir 鍏ㄥ姞杞斤紙鍘熷琛屼负锛夆€斺€斾繚搴曡兘瑕嗙洊浣忚€?bundle銆?
//
// **鍙姞杞藉綋鍓嶅彉浣?*锛歍UI 鈫?`lazy/`锛宧eadless 鈫?`lazy-headless/`锛宭ite-wb 鈫?`lazy-lite-wb/`
// 鈥斺€?涓庝笅鏂?bundle 鍒嗘淳閫昏緫瀵归綈锛岃法鍙樹綋鐨?chunk 涓嶅睘浜庢湰杩涚▼鐢ㄥ埌鐨勪唬鐮併€?
//
// 鎸傞挬瀛愬繀椤绘斁鍦?`isHeadless`/`forceLiteWb` 瀹氫箟涔嬪悗銆乥undle 鍒嗘淳 IIFE 涔嬪墠锛?
//   - 鍓嶈€呮槸涓轰簡鍑芥暟浣撴眰鍊兼椂鑳芥嬁鍒板€硷紙閬垮厤 TDZ锛?
//   - 鍚庤€呮槸涓轰簡 bundle 鍔犺浇鍚庢簮鐮侀噷鑳界珛鍗抽€氳繃 globalThis 璁块棶鍒?
//
// 鍔犺浇澶辫触闈欓粯鈥斺€斿崌绾ф祦绋嬩笉鍥犻鐑け璐ヨ€屼腑鏂€傚疄闄呯殑 IO / require 璇箟缁嗚妭瑙?
// `bin/preload-lazy-chunks.cjs`锛屾澶勫彧鍋氬彉浣撹矾寰勫垎娲俱€?
global.__CODEBUDDY_PRELOAD_LAZY_CHUNKS__ = async function preloadLazyChunks() {
    const pathInner = require('path');
    const { preloadLazyChunks: run } = require('./preload-lazy-chunks.cjs');
    const variant = forceLiteWb ? 'lazy-lite-wb' : isHeadless ? 'lazy-headless' : 'lazy';
    const chunkDir = pathInner.resolve(__dirname, '..', 'dist', variant);
    const result = await run(chunkDir);
    return { ...result, variant };
};

// lite-wb bundle 鏄?ESM 鍑哄浘锛坄.mjs`锛宧eap 浼樺寲 2026-09-02锛夛紝蹇呴』璧?`await import()`锛?
// 鍏跺畠 bundle 浠嶆槸 CJS `.js`锛屼繚鐣?`require()`銆傛暣涓垎娲惧寘鎴?async IIFE 浠ユ敮鎸?
// 娣峰悎鍔犺浇锛沚in 鍙仛鍏ュ彛鍒嗘淳锛屼笉鎵挎媴鍚庣画鍚屾 boot锛坆undle 鍐呴儴鍚勮嚜澶勭悊锛夈€?
;(async () => {
    const startupProfile = globalThis.__CODEBUDDY_STARTUP_PROFILER__;
    if (startupProfile) {
        startupProfile.bundle = forceLiteWb ? 'lite-wb' : isHeadless ? 'headless' : 'tui';
        startupProfile.markEnd('bootstrap');
        startupProfile.markStart('module_load', 'Bundle evaluation + component registration');
    }
    const pathMod = require('path');
    const url = require('url');
    const distDir = pathMod.resolve(__dirname, '..', 'dist');
    const importMjs = async name => import(url.pathToFileURL(pathMod.join(distDir, name)).href);
    try {
        if (forceLiteWb) {
            await importMjs('codebuddy-lite-wb.mjs');
        } else if (isHeadless) {
            require('../dist/codebuddy-headless');
        } else {
            require('../dist/codebuddy');
        }
    } catch (e) {
        // 浜х墿缂哄け閫愮骇鍥為€€锛歭ite-wb 鈫?headless 鈫?full銆侲RR_MODULE_NOT_FOUND 鏄?
        // ESM import() 鐨勫搴?code锛汳ODULE_NOT_FOUND 鏄?CJS require 鐨勩€?
        const missing = e && (e.code === 'MODULE_NOT_FOUND' || e.code === 'ERR_MODULE_NOT_FOUND');
        if (missing) {
            if (forceLiteWb) {
                try {
                    if (startupProfile) { startupProfile.bundle = 'headless'; }
                    require('../dist/codebuddy-headless');
                } catch (e2) {
                    if (e2.code === 'MODULE_NOT_FOUND') {
                        if (startupProfile) { startupProfile.bundle = 'tui'; }
                        require('../dist/codebuddy');
                    } else {
                        throw e2;
                    }
                }
            } else if (isHeadless) {
                if (startupProfile) { startupProfile.bundle = 'tui'; }
                require('../dist/codebuddy');
            } else {
                throw e;
            }
        } else {
            throw e;
        }
    }
})().catch(e => {
    console.error(e);
    process.exit(1);
});

--- PATH search ---
--- npm global shims ---
```

**Tool: `pwsh`**

```json
{
  "description": "Test node trae-cn and dsh CLI availability",
  "command": "$ErrorActionPreference='SilentlyContinue'\nWrite-Output \"node: $(node --version 2>&1)\"\nWrite-Output \"npm: $(npm --version 2>&1)\"\nWrite-Output '--- trae-cn --version ---'\n& 'D:\\Program Files\\Trae CN\\bin\\trae-cn.cmd' --version 2>&1 | Select-Object -First 5\nWrite-Output '--- dsh on path ---'\nGet-Command dsh -ErrorAction SilentlyContinue | Select-Object Name, Source | Format-Table -AutoSize\nWrite-Output '--- DSH config dirs ---'\nGet-ChildItem \"$env:USERPROFILE\" -Directory -Force | Where-Object { $_.Name -match '^\\.dsh|deepseek' } | Select-Object FullName | Format-Table -AutoSize"
}
```

**Result**

```
node: v24.14.0
npm: 11.19.1
--- trae-cn --version ---
1.107.1
e9a230d57e18d2277818242552b82a145ef27ba0
x64
--- dsh on path ---

Name    Source                                                     
----    ------                                                     
dsh.cmd D:\Program Files\deepseek\resources\runtime\cli\bin\dsh.cmd


--- DSH config dirs ---

FullName           
--------           
C:\Users\Admin\.dsh


```

**Tool: `pwsh`**

```json
{
  "description": "Run bundled codebuddy CLI version check",
  "command": "$ErrorActionPreference='SilentlyContinue'\n$env:CODEBUDDY_FORCE_HEADLESS_BUNDLE='1'\n& node 'D:\\Program Files\\WorkBuddy\\resources\\app.asar.unpacked\\cli\\bin\\codebuddy' --version 2>&1 | Select-Object -First 10",
  "timeoutMs": 90000
}
```

**Result**

```
2.176.0
```

**Tool: `pwsh`**

```json
{
  "description": "Inspect DSH config directory and CLI help",
  "command": "$ErrorActionPreference='SilentlyContinue'\nWrite-Output '--- ~/.dsh ---'\nGet-ChildItem \"$env:USERPROFILE\\.dsh\" -Force | Select-Object Mode, Length, Name | Format-Table -AutoSize\nWrite-Output '--- dsh --help ---'\n& 'D:\\Program Files\\deepseek\\resources\\runtime\\cli\\bin\\dsh.cmd' --help 2>&1 | Select-Object -First 40",
  "timeoutMs": 60000
}
```

**Result**

```
--- ~/.dsh ---

Mode   Length Name              
----   ------ ----              
d-----        attachments       
d-----        dsh-runtimes      
d-----        llm-deepseek      
d-----        office-kit        
d-----        profiles          
d-----        sessions          
d-----        storages          
-a---- 37     .anonymous-user-id
-a---- 511    .credentials.yaml 


--- dsh --help ---
Usage: dsh [--profile] <name> [options] [app-args...]
       dsh plugin --profile <name> <pnpm-args...>

dsh: boot a DeepSeek Harness profile — an ordered stack of plugin-bundle patch
layers under your own overrides.

Arguments:
  args                           arguments for the booted profile's app (see:
                                 dsh --profile <name> --help)

Options:
  -V, --version                  output the version number
  --profile <name>               the profile under $DSH_HOME/profiles to boot
  --from-default-profile <name>  replace a custom profile with a fresh copy of a
                                 shipped profile template
  --patch <path>                 extra patch-list overlay applied after the
                                 profile layer (repeatable)
  --dump-config                  print the composed profile tree and exit
  --dump-config-schema           print JSON Schema for profile entries and
                                 patches without mounting
  --dump-default-config          print the profile tree without its user layer
                                 or --patch overlays and exit

Examples:
  dsh web                                   boot the web profile (same as: dsh --profile web)
  dsh rescue --from-default-profile web
                                            recreate rescue from the shipped web template, then boot it
  dsh headless "run the tests"              answer one task, print the result, and exit
  dsh tui --patch ./extra.yml               boot a custom profile with one extra overlay
  dsh tui --resume <session>                arguments after the launcher flags reach the app
  dsh web --help                            the web app's own flags and help
  dsh plugin --profile tui add <package>    install a plugin into the tui profile

```

**Tool: `skill`**

```json
{
  "name": "memory-recall"
}
```

**Result**

````
<skill_content name="memory-recall">
<skill_resources>
Resources for this skill are managed by provider "memsearch".
Load referenced resources only as needed.
</skill_resources>

<skill_instructions>
# Memory Recall

Search memsearch's persistent memory for context relevant to the user's question. The memory store is shared across agents (Claude Code, Codex, OpenClaw, OpenCode, DeepSeek Harness), so it can surface past work, decisions, and conversation fragments from any of them.

## When to use

Use this skill when the user's question could benefit from historical context: they reference past work, ask what was done before, or the current task could reuse earlier decisions or findings. A search is cheap (one index query), so when in doubt, run it.

## Steps

### 1. Search for relevant chunks

Run a semantic search over the project's memsearch collection. The plugin derives the collection from the current working directory when this skill is loaded:

```bash
& 'C:\Users\Admin\.local\bin\memsearch.exe' search "{{QUERY}}" --top-k 5 --json-output --milvus-uri "~/.memsearch/milvus.db" --default-collection "ms_default_workspace_7efcc832"
```

Before each search, check whether `~/.memsearch/config.toml` or the project's
`.memsearch.toml` exists. If neither exists, add `--provider onnx` to the command.
Otherwise, leave the provider unset so the existing configuration applies.

Replace `{{QUERY}}` with a concise natural-language summary of what the user needs. The `--json-output` results contain `content`, `source`, `heading`, `score`, and `chunk_hash`.

### 2. Expand promising results

For the most promising results, expand the full markdown section to see surrounding context:

```bash
& 'C:\Users\Admin\.local\bin\memsearch.exe' expand <chunk_hash> --milvus-uri "~/.memsearch/milvus.db" --default-collection "ms_default_workspace_7efcc832"
```

### 3. Drill into the original conversation (optional)

When an expanded result contains an anchor comment like

```
<!-- session:<id> turn:<N> db:<path> -->
```

you can render the original conversation around that turn:

```bash
& 'D:\Program Files\Python\Python315\python.exe' "C:\Users\Admin\.dsh\profiles\desktop\node_modules\@zilliz\memsearch-dsh/scripts/parse-transcript.py" --db "<path>" --turn <N> --context 3
```

Pass `--context 0` for just the target turn, or omit `--turn` to see the most recent turns.

### 4. Report a curated summary

Return a concise summary of the relevant context to the user, citing the memory source files where useful. If the search finds nothing relevant, say so plainly in one line and proceed without it. Do not fabricate memories.

## Notes

- The memory store is plain markdown under `<project>/.memsearch/memory/YYYY-MM-DD.md`. Milvus is a derived search index; a chunk may be indexed slightly behind the markdown source.
- If `memsearch` is not on PATH, prefix with the detected command `& 'C:\Users\Admin\.local\bin\memsearch.exe'` (which may be `uvx --from 'memsearch[onnx]' memsearch`).
- Prefer the final, user-facing outcome over raw transcript detail.

</skill_instructions>
</skill_content>
````

**Tool: `pwsh`**

```json
{
  "description": "Search memory for Trae and WorkBuddy collaboration context",
  "command": "$ErrorActionPreference='SilentlyContinue'\n$p = \"$env:USERPROFILE\\.memsearch\\config.toml\"\nif (Test-Path $p) { Write-Output \"config: yes\" } else { Write-Output \"config: no\" }\n& 'C:\\Users\\Admin\\.local\\bin\\memsearch.exe' search \"Trae WorkBuddy MCP 多工具协作\" --top-k 5 --json-output --milvus-uri \"~/.memsearch/milvus.db\" --default-collection \"ms_default_workspace_7efcc832\" --provider onnx 2>&1 | Select-Object -First 60",
  "timeoutMs": 120000
}
```

**Result**

```
config: no
[exit code: 1]
```

**Tool: `pwsh`**

```json
{
  "description": "Check memsearch executable and run simple search",
  "command": "Test-Path 'C:\\Users\\Admin\\.local\\bin\\memsearch.exe'\n& 'C:\\Users\\Admin\\.local\\bin\\memsearch.exe' --version 2>&1 | Select-Object -First 5\n& 'C:\\Users\\Admin\\.local\\bin\\memsearch.exe' search \"Trae 协作\" --top-k 3 --milvus-uri \"$env:USERPROFILE\\.memsearch\\milvus.db\" --default-collection \"ms_default_workspace_7efcc832\" --provider onnx 2>&1 | Select-Object -First 30",
  "timeoutMs": 120000
}
```

**Result**

```
True
memsearch, version 0.4.24
[stderr]
memsearch.exe : Error: Collection 'ms_default_workspace_7efcc832' does not exist at 'C:\Users\Admin\.memsearch\milvus.d
b'. Run 'memsearch index <path> ...' to create it, or verify --collection and --milvus-uri.
所在位置 行:3 字符: 1
+ & 'C:\Users\Admin\.local\bin\memsearch.exe' search "Trae 协作" --top-k  ...
+ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : NotSpecified: (Error: Collecti...d --milvus-uri.:String) [], RemoteException
    + FullyQualifiedErrorId : NativeCommandError
 
[exit code: 1]
```

</details>

我查看了你电脑上的实际安装情况，结论是：**能一起用，但不是三个 AI 直接“对话”式的合作**，需要靠文件、命令行和共享工具来配合。以下是实际验证到的信息和可行做法。

## 机器上的实际状态

| 工具 | 版本 | 可用于协作的接口 |
|---|---|---|
| DeepSeek Harness（我） | — | 可执行命令、读写文件、接入 MCP；写入范围限于 `C:\Users\Admin\Documents\deepseek-harness\default-workspace` |
| WorkBuddy（腾讯） | 5.11.3 | 内置 CodeBuddy Code CLI **2.176.0**（`...\WorkBuddy\resources\app.asar.unpacked\cli\bin\codebuddy`，实测可跑），支持 `-p` 无头模式、`--serve`、`--acp`/`--a2a`；MCP 配置在 `C:\Users\Admin\.workbuddy\mcp.json`（当前为空） |
| TRAE CN | 3.4.18 | 自带 CLI `D:\Program Files\Trae CN\bin\trae-cn.cmd`（实测 `--version` 正常），MCP 配置在 `C:\Users\Admin\.trae-cn\mcps`，另有 skills 目录 |

## 三种协作方式（按落地难度排序）

**1. 共享同一个项目目录（最实用，零配置）**
三个工具都指向同一个文件夹：我负责批量修改、运行命令、生成文档；Trae 作为 IDE，供你看 diff、单点手改和调试；WorkBuddy 负责文档、图片和资料整理。关键规则是**同一时刻只让一个 agent 改同一批文件**，并用 git 做检查点，否则会互相覆盖。

**2. 我从终端调用它们的 CLI（已可验证）**
- `trae-cn <路径>` 打开文件或目录，`trae-cn -d 文件1 文件2` 打开 diff —— 我改完代码后，可以直接在 Trae 里弹出 diff 供你审核。
- `codebuddy -p "..."` 可以把子任务交给 WorkBuddy 的引擎执行（比如让它再审一遍方案）。但它要消耗你的腾讯账号额度，**需要你明确同意我才会调用**。

**3. 共享 MCP 工具 / A2A（进阶）**
装一个公共 MCP server，三个助手就都能使用同一套工具（浏览器、数据库、文件等）。注意共享的是“工具”，不是上下文和记忆，各自仍然只知道自己那份对话。真正的 agent 互调（A2A）在技术上可行（WorkBuddy CLI 有 `--a2a`），但 DSH 没有内置 A2A 客户端，需要单独写适配器，不是开箱即用。

## 三个要提前知道的限制

- 我的沙箱只允许写入上面那个工作区；如果项目在 D 盘别处，我能读，但写入需要你改策略或逐次审批。
- 三个 AI 的上下文互不相通，我不知道它们在聊什么，它们也不知道我在做什么。
- 各自启动 dev server 时注意端口冲突。

另外，我还可以在工作区里放一份共享规则文件（`AGENTS.md` 给 WorkBuddy，`.trae\rules\project_rules.md` 给 Trae），让三个助手遵守同一套项目约定——这是成本最低的“对齐”手段。

要不要我先做个最小演示？比如：用 `trae-cn` 打开当前工作区，我改一个文件，你在 Trae 里看 diff。告诉我你实际想协作的项目目录，我就按那个目录来搭。

> 目前你是需要充值才能使用，而【workbuddy】和【TreaCodeCN】都是领积分进行使用，以谁作为主对话作为指导者，是最好的方案。

直接说结论：**别让我当主对话。** 主对话应该放在积分制那一边，我退到“顾问 + 验收”的位置。

## 为什么

主对话的特点是：它要长期保留上下文、调用频率最高，因此每个 token 都在反复付费。付费工具（我）按量计费，最适合短任务和一次性难题；不适合作为长期保留上下文的主力。反过来，积分制的工具虽然有额度限制，但日常对话多、长上下文并不心疼。

所以分工原则是：**谁便宜谁来保存上下文，谁强谁来处理难题。**

## 具体怎么排

| 角色 | 谁 | 干什么 |
|---|---|---|
| 主对话、指导者 | **WorkBuddy** | 需求澄清、方案设计、任务拆解、进度跟踪、文档、PPT、表格、调研 |
| 代码执行器 | **Trae CN** | 在 IDE 里改代码、跑测试、看 diff、调试；改代码时切进 Trae，不要挤在主对话里 |
| 付费外援 | **我** | 架构评审、跨文件重构、疑难 bug、生成 Office 文件、最终验收；每次只接收一张“任务卡”，干完就结束 |

如果按你平时的主要工作来选择：**代码占大头 → 主对话放 Trae CN**（它的仓库上下文最省事）；**文档、办公、跨应用自动化占大头 → 主对话放 WorkBuddy**（它的覆盖面更宽）。只选一个当“指导者”，我推荐 WorkBuddy——它更像项目负责人，Trae 更像负责具体操作的工具。

## 省钱的关键动作

1. **把长对话留在积分侧，给我只发“自包含任务卡”**：
   ```
   目标：
   涉及文件：
   约束：
   验收标准：
   ```
2. **我的会话要短**。我的每一轮都在重新支付上下文费用；聊得越久，越不划算。一次任务、一个结论，然后结束。
3. **让我负责验收，不负责生产**。让我审查一遍比返工更便宜，这是我性价比最高的用法。
4. **积分快用完时**：先用我确认关键决策（一次短问），再让积分工具去执行琐碎工作。
5. 不要让我和它俩反复互传原始文件。传递**结论**，不传全文。

## 一个容易忽略的点

谁当主对话，主要看**计划和需求需要保留多久**（并非模型强弱）：
- 需要保留几小时到几天的计划 → 留在积分侧；
- 一次性、高难度的判断 → 丢给我，做完即走。

如果你的工作是“一个项目连续推进几天”，WorkBuddy 或 Trae 主对话 + 我每天插手 1–2 次，最省。如果是“每天几十个小任务”，主对话放积分侧、我基本不参与，最省。

你日常主要是写代码，还是文档、办公那类？确定主要方向后，我可以直接给你写一份三方分工说明（`AGENTS.md` + `.trae\rules\project_rules.md`），放进共享目录，让三个工具都按同一套规则执行。
