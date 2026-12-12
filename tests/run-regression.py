"""Run from any directory: python tests/run-regression.py [--live-offline]."""
from pathlib import Path
import argparse, subprocess, sys, os
root=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--live-offline',action='store_true');args=p.parse_args()
env=os.environ.copy()
if 'CHROMIUM_PATH' not in env:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        env['CHROMIUM_PATH']=pw.chromium.executable_path if not Path('/usr/bin/chromium').exists() else '/usr/bin/chromium'
tests=[x for x in sorted((root/'tests').glob('v*.py')) if x.name!='v38-offline.py' or args.live_offline]
commands=[[sys.executable,str(x)] for x in tests]+[['node',str(root/'tests/v38-worker.cjs')]]
failed=[]
for cmd in commands:
    print('\n==',Path(cmd[-1]).name,'==',flush=True)
    try:
        if subprocess.run(cmd,cwd=root,env=env,timeout=120).returncode: failed.append(cmd[-1])
    except subprocess.TimeoutExpired: failed.append(cmd[-1])
print(f'\n{len(commands)-len(failed)}/{len(commands)} suites passed.');print('Failures:',failed or 'none')
sys.exit(bool(failed))
