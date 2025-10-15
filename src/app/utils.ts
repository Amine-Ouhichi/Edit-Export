// Ouvre la boîte de dialogue "Ouvrir un fichier" du navigateur
export async function loadFile(accept: Record<string, string[]>): Promise<File> {
  // Le 'as any' est une astuce car ces API ne sont pas toujours dans les types par défaut
  const [fileHandle] = await (window as any).showOpenFilePicker({
    types: [{ accept }],
  });
  return await fileHandle.getFile();
}

// Ouvre la boîte de dialogue "Enregistrer sous" du navigateur
export async function createFileWriter(extName = 'mp4'): Promise<FileSystemWritableFileStream> {
  const fileHandle = await (window as any).showSaveFilePicker({
    suggestedName: `WebAV-export-${Date.now()}.${extName}`,
  });
  return fileHandle.createWritable();
}