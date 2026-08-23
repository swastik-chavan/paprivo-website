import heic2any from 'heic2any';

export async function convertHeicToJpeg(file: File): Promise<File> {
  const isHeic =
    file.type === 'image/heic' ||
    file.type === 'image/heif' ||
    file.name.toLowerCase().endsWith('.heic') ||
    file.name.toLowerCase().endsWith('.heif');

  if (!isHeic) {
    return file;
  }

  try {
    const resultBlob = await heic2any({
      blob: file,
      toType: 'image/jpeg',
      quality: 0.92,
    });

    const singleBlob = Array.isArray(resultBlob) ? resultBlob[0] : resultBlob;
    const newName = file.name.replace(/\.(heic|heif)$/i, '.jpg');

    return new File([singleBlob], newName, { type: 'image/jpeg' });
  } catch (error) {
    console.error('Error converting HEIC file:', error);
    throw new Error(`Failed to decode HEIC image "${file.name}". Please ensure it is a valid HEIC/HEIF photo.`);
  }
}
