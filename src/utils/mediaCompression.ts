import * as ImageManipulator from 'expo-image-manipulator';

export interface CompressionOptions {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
}

// Compress image
export const compressImage = async (
    uri: string,
    options: CompressionOptions = {}
): Promise<string> => {
    const {
        maxWidth = 1080,
        maxHeight = 1920,
        quality = 0.8,
    } = options;

    try {
        const manipResult = await ImageManipulator.manipulateAsync(
            uri,
            [{ resize: { width: maxWidth, height: maxHeight } }],
            { compress: quality, format: ImageManipulator.SaveFormat.JPEG }
        );

        return manipResult.uri;
    } catch (error) {
        console.error('Error compressing image:', error);
        throw error;
    }
};

// Get image dimensions
export const getImageDimensions = async (uri: string): Promise<{ width: number; height: number }> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            resolve({ width: img.width, height: img.height });
        };
        img.onerror = reject;
        img.src = uri;
    });
};

// Calculate resize dimensions while maintaining aspect ratio
export const calculateResizeDimensions = (
    originalWidth: number,
    originalHeight: number,
    maxWidth: number,
    maxHeight: number
): { width: number; height: number } => {
    let width = originalWidth;
    let height = originalHeight;

    if (width > maxWidth) {
        height = (maxWidth / width) * height;
        width = maxWidth;
    }

    if (height > maxHeight) {
        width = (maxHeight / height) * width;
        height = maxHeight;
    }

    return { width: Math.round(width), height: Math.round(height) };
};

// Generate thumbnail from image
export const generateThumbnail = async (uri: string): Promise<string> => {
    try {
        const manipResult = await ImageManipulator.manipulateAsync(
            uri,
            [{ resize: { width: 200, height: 200 } }],
            { compress: 0.5, format: ImageManipulator.SaveFormat.JPEG }
        );

        return manipResult.uri;
    } catch (error) {
        console.error('Error generating thumbnail:', error);
        throw error;
    }
};

// Blur image (for snap previews)
export const blurImage = async (uri: string, blurAmount: number = 80): Promise<string> => {
    try {
        // Note: expo-image-manipulator doesn't support blur directly
        // This is a placeholder - you might need to use a different library
        // or implement server-side blurring
        const manipResult = await ImageManipulator.manipulateAsync(
            uri,
            [{ resize: { width: 100 } }], // Reduce size as a simple "blur" effect
            { compress: 0.3, format: ImageManipulator.SaveFormat.JPEG }
        );

        return manipResult.uri;
    } catch (error) {
        console.error('Error blurring image:', error);
        throw error;
    }
};
