import sharp from 'sharp';

/**
 * @param {Buffer} inputBuffer - Raw image data (Buffer).
 * @param {number} width - Thumbnail width in px.
 * @returns {Promise<Buffer>} - Thumbnail buffer.
 */
export async function generateThumbnail(inputBuffer, width = 200) {
  try {
    return await sharp(inputBuffer).resize({ width }).jpeg({ quality: 80 }).toBuffer();
  } catch (error) {
    console.error(`Error generating thumbnail: ${error.message}`);
  }
}
