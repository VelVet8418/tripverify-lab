# 本机重放 / Local replay

在 Windows 的 PowerShell 7.4+ 进入 `examples/dsh`。使用 Node.js 24.22.3、Python 3.12、Git 和 npm。以下命令安装公开依赖，读取两个固定版本的公开仓库，并在独立的临时目录运行测试。首次准备需要联网。使用完毕可自行移除本次新建的临时目录。

Start in `examples/dsh` on Windows with PowerShell 7.4+, Node.js 24.22.3, Python 3.12, Git and npm. Review the scripts first. Setup downloads public dependencies into a fresh temporary directory. Model messages are scripted on loopback. No provider key is required.

```powershell
$demo = (Get-Location).Path
$lab = Join-Path $env:TEMP ("verdict-lab-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $lab | Out-Null
git clone --filter=blob:none --no-checkout https://github.com/deepseek-ai/deepseek-harness.git "$lab\dsh"
git -C "$lab\dsh" checkout --detach 9e7a0955611d0ce6ad198b8b750cbb90ee1d120b
git clone https://github.com/VelVet8418/cite-or-die.git "$lab\cite"
git -C "$lab\cite" checkout --detach 41901a0614ffc6d47b5c9cf0420be3de99465ad9
python -m venv "$lab\py"
$py = Join-Path $lab 'py\Scripts\python.exe'
& $py -m pip install --only-binary=:all: tripverify==0.3.0 pydantic==2.14.4
New-Item -ItemType Directory -Path "$lab\cli" | Out-Null
npm.cmd install --prefix "$lab\cli" --ignore-scripts --no-fund --no-audit --save-exact '@deepseek-ai/dsh@0.3.0-rc.4'
$entry = Join-Path $lab 'cli\node_modules\@deepseek-ai\dsh\lib\bin.js'
node "$demo\replay.mjs" "$lab\dsh" $entry $py "$lab\cite" > "$lab\mine.json"
if ($LASTEXITCODE -eq 0) { & $py -X utf8 "$demo\score.py" "$lab\mine.json" }
```

可选的第二版 / Optional second runtime

```powershell
& $py -m pip install --only-binary=:all: deepseek-harness-sdk==0.3.0rc2
$entry2 = Join-Path $lab 'py\Lib\site-packages\deepseek_harness_runtime\runtime\deepseek-harness-sdk-runtime-win-x64.exe'
node "$demo\replay.mjs" "$lab\dsh" $entry2 $py "$lab\cite" > "$lab\mine-rc2.json"
if ($LASTEXITCODE -eq 0) { & $py -X utf8 "$demo\score.py" "$lab\mine-rc2.json" }
```

请只分享平台、版本、样例编号、预期与实际差异。不要公开原始日志、个人目录、订单或账号信息。若本机环境阻止执行，请保留未验证状态。

Share only platform, runtime version, case ID and expected versus observed behavior. Avoid raw logs, local paths, private travel details or account information. A blocked run remains unverified.
