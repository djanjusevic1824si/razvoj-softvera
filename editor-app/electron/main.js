import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import path from 'node:path'
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises'
import AdmZip from "adm-zip";
import os from 'node:os'
import { procitajNalog } from './nalog.js'

const dozvoljeniFolderi = new Set()
const preskoci = new Set(['node_modules', 'target'])

function proveriPutanju(putanja) {
    const puna = path.resolve(putanja)
    for (const koren of dozvoljeniFolderi) {
        const rel = path.relative(koren, puna)
        if (!rel.startsWith('..') && !path.isAbsolute(rel)) return puna
    }
    throw new Error('Pristup nije dozvoljen: ' + putanja)
}

async function citajStablo(folder) {
    const stavke = await readdir(folder, { withFileTypes: true })
    const rezultat = []
    for (const s of stavke) {
        if (s.name.startsWith('.') || preskoci.has(s.name)) continue
        const putanja = path.join(folder, s.name)
        if (s.isDirectory()) {
            rezultat.push({ ime: s.name, putanja, tip: 'folder', deca: await citajStablo(putanja) })
        } else {
            rezultat.push({ ime: s.name, putanja, tip: 'fajl' })
        }
    }
    return rezultat.sort((a, b) =>
        a.tip === b.tip ? a.ime.localeCompare(b.ime) : a.tip === 'folder' ? -1 : 1
    )
}

function registrujIpc() {
    ipcMain.handle('os:nalog', () => procitajNalog(process.env.RAF_NALOG ?? os.userInfo().username))
    ipcMain.handle('ping', () => 'pong iz main procesa')

    ipcMain.handle('fs:izaberiFolder', async () => {
        const rez = await dialog.showOpenDialog({ properties: ['openDirectory'] })
        if (rez.canceled) return null
        const folder = path.resolve(rez.filePaths[0])
        dozvoljeniFolderi.add(folder)
        return folder
    })

    ipcMain.handle('fs:citajStablo', (_e, folder) => citajStablo(proveriPutanju(folder)))
    ipcMain.handle('fs:citajFajl', (_e, putanja) => readFile(proveriPutanju(putanja), 'utf-8'))
    ipcMain.handle('fs:pisiFajl', (_e, putanja, sadrzaj) =>
        writeFile(proveriPutanju(putanja), sadrzaj, 'utf-8')
    )

    ipcMain.handle('zip:napraviRadniFolder', async (_e, ime) => {
        const cistoIme = ime.replace(/[^a-zA-Z0-9_-]/g, '_')
        const folder = path.join(app.getPath('documents'), 'RAF_LMS', cistoIme)
        await mkdir(folder,  { recursive: true })
        dozvoljeniFolderi.add(folder)
        return folder
    })

    ipcMain.handle('zip:raspakuj', (_e, bajtovi, folder) => {
        const zip = new AdmZip(Buffer.from(bajtovi))
        zip.extractAllTo(proveriPutanju(folder), true)
    })

    ipcMain.handle('zip:spakuj', (_e, folder) => {
        const zip = new AdmZip();
        zip.addLocalFolder(proveriPutanju(folder),'',(ime) =>
            !ime.split(/[\\/]/).some((deo) => preskoci.has(deo))
        )
        return zip.toBuffer()
    })
}

function napraviProzor() {
    const prozor = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(import.meta.dirname, 'preload.cjs')
        }
    })
    prozor.loadURL('http://localhost:5173')
}

app.whenReady().then(() => {
    registrujIpc()
    napraviProzor()
})

app.on('window-all-closed', () => app.quit())