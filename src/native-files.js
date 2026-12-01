import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

function toBase64(value) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(reader.error || new Error('Could not read file data'));
    reader.readAsDataURL(new Blob([value]));
  });
}

async function saveFile(name, content, mimeType) {
  if (!Capacitor.isNativePlatform()) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return { method: 'browser' };
  }

  const data = await toBase64(content);
  const saved = await Filesystem.writeFile({
    path: name,
    data,
    directory: Directory.Cache,
    recursive: true
  });

  await Share.share({
    title: name,
    text: 'Daily Hustle Tracker file',
    files: [saved.uri],
    dialogTitle: 'Save or share ' + name
  });
  return { method: 'native-share' };
}

window.NativeFiles = { saveFile };
