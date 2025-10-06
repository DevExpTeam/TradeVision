const path = require('path');
const fs = require('fs');

const APPS_ROOT_DIR = 'apps';

class PackageManagement {
    constructor() {
        this.commandPrefix = '--app';
        this.app;
        this.appDir;

        this.getAppNameByArgv();
        this.checkAppExists();
        this.checkAppPackage();
        this.run();
    }

    getAppNameByArgv() {
        const argv = process.argv.splice(2);
        const appIndex = argv.findIndex(str => str.indexOf(`${this.commandPrefix}=`) >= 0);

        if (appIndex < 0) {
            throw new Error('Unknow app name');
        }

        this.app = argv[appIndex].replace(`${this.commandPrefix}=`, '').trim();
    }

    checkAppExists() {
        const appDir = path.posix.join(__dirname, APPS_ROOT_DIR, this.app);
        
        if (!fs.existsSync(appDir)) {
            throw new Error('App dir not exists');
        }
        
        this.appDir = appDir;
    }

    checkAppPackage() {
        const filePath = path.posix.join(__dirname, APPS_ROOT_DIR, this.app, 'package.json');

        if (!fs.existsSync(filePath)) {
            throw new Error('package.json not found');
        }
    }

    readPackage(fp) {
        const content = fs.readFileSync(fp, 'utf8');
        return JSON.parse(content);
    }

    run() {
        const entries = fs.readdirSync(__dirname);
        let deps = {};
        let devDeps = {};
        
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            const entryPath = path.posix.join(__dirname, entry);
            const stat = fs.statSync(entryPath);

            if (stat.isFile() || entry.indexOf('.') === 0 || entry === 'node_modules' || entry === APPS_ROOT_DIR) {
                continue;
            }
            
            const depsPackagePath = path.join(entryPath, 'package.json');

            if (fs.existsSync(depsPackagePath)) {
                const pkg = this.readPackage(depsPackagePath);

                deps = { ...deps, ...pkg.dependencies };
                devDeps = { ...devDeps, ...pkg.devDependencies };
            }
        }

        let mainPkg = this.readPackage(path.posix.join(__dirname, APPS_ROOT_DIR, this.app, 'package.json'));
        
        mainPkg = {
            ...mainPkg,
            dependencies: {
                ...mainPkg.dependencies,
                ...deps
            },
            devDependencies: {
                ...mainPkg.devDependencies,
                ...devDeps
            }
        };
        
        fs.writeFileSync(path.posix.join(__dirname, APPS_ROOT_DIR, this.app, '.deploy', 'package.json'), JSON.stringify(mainPkg))
    }
}


new PackageManagement();