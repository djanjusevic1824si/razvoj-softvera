const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('sistem', {
    ping: () => ipcRenderer.invoke('ping'),
    izaberiFolder: () => ipcRenderer.invoke('fs:izaberiFolder'),
    citajStablo: (folder) => ipcRenderer.invoke('fs:citajStablo', folder),
    citajFajl: (putanja) => ipcRenderer.invoke('fs:citajFajl', putanja),
    pisiFajl: (putanja, sadrzaj) => ipcRenderer.invoke('fs:pisiFajl', putanja, sadrzaj),
    napraviRadniFolder: (ime) => ipcRenderer.invoke('zip:napraviRadniFolder', ime),
    raspakujZip: (bajtovi, folder) => ipcRenderer.invoke('zip:raspakuj', bajtovi, folder),
    spakujZip: (folder) => ipcRenderer.invoke('zip:spakuj', folder),
    procitajNalog: () => ipcRenderer.invoke('os:nalog')
})