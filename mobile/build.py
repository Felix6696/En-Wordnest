"""Package the local web app for Android. Requires JDK 17+ and Android SDK 35 on Windows."""
import base64, hashlib, os, re, secrets, shutil, subprocess as sp, tempfile, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MOBILE = ROOT / 'mobile'
CACHE = Path(os.environ['LOCALAPPDATA']) / 'CijianBuild'
SDK = Path(os.environ.get('ANDROID_HOME', CACHE / 'sdk'))
JDK = Path(os.environ.get('JAVA_HOME') or r'C:\Program Files\Java\latest\jdk-21') / 'bin'
TOOLS = next((p for p in [SDK/'tools35', SDK/'build-tools/35.0.0'] if (p/'aapt2.exe').exists()), SDK/'tools35')
ANDROID = next((p for p in [SDK/'platform35/android.jar',SDK/'platforms/android-35/android.jar'] if p.exists()), SDK/'platform35/android.jar')
RELEASE = ROOT/'release'

# Keep the upgrade key outside the app, protected by the current Windows user's DPAPI.
def key(env):
    folder=CACHE/'signing'; folder.mkdir(parents=True, exist_ok=True)
    store=folder/'cijian.p12'; secret=folder/'pass.dpapi'
    ps=[shutil.which('pwsh.exe') or 'powershell.exe','-NoProfile','-NonInteractive','-Command']; env['CI_SECRET_PATH']=str(secret)
    if not secret.exists():
        if store.exists(): raise SystemExit('Signing password missing; restore it instead of changing identity.')
        env['CI_KEY_PASS']=secrets.token_hex(24)
        sp.run(ps+["$ErrorActionPreference='Stop';ConvertTo-SecureString $env:CI_KEY_PASS -AsPlainText -Force | ConvertFrom-SecureString | Set-Content -Encoding ASCII -LiteralPath $env:CI_SECRET_PATH"],env=env,check=True)
        sp.run([JDK/'keytool.exe','-genkeypair','-keyalg','RSA','-keysize','3072','-validity','10000','-dname','CN=Cijian Wordbook','-alias','cijian','-keystore',store,'-storetype','PKCS12','-storepass:env','CI_KEY_PASS'],env=env,check=True)
    else:
        if not store.exists(): raise SystemExit('Signing key missing. Restore the original key to build an upgrade.')
        env['CI_KEY_PASS']=sp.check_output(ps+["$ErrorActionPreference='Stop';$s=Get-Content -LiteralPath $env:CI_SECRET_PATH | ConvertTo-SecureString;[System.Net.NetworkCredential]::new('', $s).Password"],env=env,text=True).strip()
    return store

def build():
    with tempfile.TemporaryDirectory(prefix='cijian-apk-') as work:
        w=Path(work); env=os.environ.copy();env['JAVA_HOME']=str(JDK.parent)
        def run(*args): sp.run(args,cwd=w,env=env,check=True)
        for d in ['classes','dex','res/drawable-nodpi']: (w/d).mkdir(parents=True)
        shutil.copytree(MOBILE/'res',w/'res',dirs_exist_ok=True)
        shutil.copyfile(ROOT/'assets/app-icon.png', w/'res/drawable-nodpi/pocket.png')
        run(TOOLS/'aapt2.exe','compile','--dir','res','-o','resources.zip')
        run(TOOLS/'aapt2.exe','link','-I',ANDROID,'--manifest',MOBILE/'AndroidManifest.xml','-o','unsigned.apk','resources.zip')
        run(JDK/'javac.exe','-encoding','UTF-8','--release','8','-classpath',ANDROID,'-d','classes',MOBILE/'Notebook.java')
        run(JDK/'jar.exe','cf','classes.jar','-C','classes','.')
        run(JDK/'java.exe','-cp',TOOLS/'lib/d8.jar','com.android.tools.r8.D8','--min-api','26','--lib',ANDROID,'--output','dex','classes.jar')
        with zipfile.ZipFile(w/'unsigned.apk','a',compression=zipfile.ZIP_DEFLATED) as apk:
            apk.write(w/'dex/classes.dex','classes.dex'); html=(ROOT/'index.html').read_text(encoding='utf-8')
            html=html.replace('<script src="/assets/preferences.js">','<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: blob:; connect-src \'self\' https://api.mymemory.translated.net; frame-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'"><script src="/assets/mobile-device.js"></script><script src="/assets/preferences.js">')
            assert html.count('assets/mobile-device.js')==1
            apk.writestr('assets/index.html',html);apk.write(MOBILE/'device.js','assets/assets/mobile-device.js')
            files=set(re.findall(r'/assets/([\w.-]+)',html)) | set('app-icon.png fflate.min.js pdf-fontkit.min.js pdf-lib.min.js dejavu-sans.ttf noto-sans-sc-regular.ttf cijian-song.woff'.split())
            files.update(p.name for p in (ROOT/'assets').glob('english-*.json'));files.discard('mobile-device.js')
            for name in sorted(files):apk.write(ROOT/'assets'/name,'assets/assets/'+name)
            for p in (ROOT/'assets/vendor').iterdir():apk.write(p,'assets/notices/'+p.name)
            apk.write(ROOT/'data/LICENSE-ecdict.txt','assets/notices/LICENSE-ecdict.txt');apk.write(ROOT/'data/lexicon.sqlite3','assets/lexicon.sqlite3')
        run(TOOLS/'zipalign.exe','-f','4','unsigned.apk','aligned.apk'); store=key(env)
        signer=[JDK/'java.exe','-jar',TOOLS/'lib/apksigner.jar']; run(*signer,'sign','--ks',store,'--ks-key-alias','cijian','--ks-pass','env:CI_KEY_PASS','--out','signed.apk','aligned.apk');run(*signer,'verify','--verbose','--print-certs','signed.apk');run(TOOLS/'zipalign.exe','-c','4','signed.apk')
        with zipfile.ZipFile(w/'signed.apk') as z: assert z.testzip() is None
        RELEASE.mkdir(exist_ok=True);out=RELEASE/'词间-Android-1.0.10.apk';shutil.copyfile(w/'signed.apk',out);(RELEASE/'SHA256.txt').write_text(hashlib.sha256(out.read_bytes()).hexdigest()+'  '+out.name+'\n',encoding='utf-8');print(out,flush=True)
if __name__=='__main__': build()

