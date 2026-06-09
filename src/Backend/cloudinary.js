// Cloudinary configuration for serverless file uploads
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to ignore placeholder values in .env
const isValidEnvValue = (value) => {
  if (!value) return false;
  const placeholderPatterns = [
    /your[-_]?cloudinary[-_]?cloud[-_]?name/i,
    /your[-_]?cloudinary[-_]?api[-_]?key/i,
    /your[-_]?cloudinary[-_]?api[-_]?secret/i,
    /<.+>/,
  ];
  return !placeholderPatterns.some((pattern) => pattern.test(value));
};

const hasCloudinaryConfig =
  isValidEnvValue(process.env.CLOUDINARY_CLOUD_NAME) &&
  isValidEnvValue(process.env.CLOUDINARY_API_KEY) &&
  isValidEnvValue(process.env.CLOUDINARY_API_SECRET);

// Configure Cloudinary only if credentials exist
if (hasCloudinaryConfig) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

// Storage for profile pictures
const createProfilePictureStorage = () => {
  if (hasCloudinaryConfig) {
    return new CloudinaryStorage({
      cloudinary: cloudinary,
      params: {
        folder: 'ambaturide/profile-pictures',
        allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
        transformation: [{ width: 500, height: 500, crop: 'limit' }],
      },
    });
  } else {
    const uploadDir = path.join(__dirname, '../uploads/profile-pictures');
    fs.mkdirSync(uploadDir, { recursive: true });
    return multer.diskStorage({
      destination: uploadDir,
      filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
      },
    });
  }
};

const profilePictureStorage = createProfilePictureStorage();

// Storage for driver license images
const createDriverLicenseStorage = () => {
  if (hasCloudinaryConfig) {
    return new CloudinaryStorage({
      cloudinary: cloudinary,
      params: {
        folder: 'ambaturide/driver-license',
        allowed_formats: ['jpg', 'jpeg', 'png', 'pdf'],
      },
    });
  } else {
    const uploadDir = path.join(__dirname, '../uploads/driver-license');
    fs.mkdirSync(uploadDir, { recursive: true });
    return multer.diskStorage({
      destination: uploadDir,
      filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
      },
    });
  }
};

const driverLicenseStorage = createDriverLicenseStorage();

// Storage for vehicle images
const createVehicleImageStorage = () => {
  if (hasCloudinaryConfig) {
    return new CloudinaryStorage({
      cloudinary: cloudinary,
      params: {
        folder: 'ambaturide/vehicle-images',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ width: 1200, height: 800, crop: 'limit' }],
      },
    });
  } else {
    const uploadDir = path.join(__dirname, '../uploads/vehicle-images');
    fs.mkdirSync(uploadDir, { recursive: true });
    return multer.diskStorage({
      destination: uploadDir,
      filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
      },
    });
  }
};

const vehicleImageStorage = createVehicleImageStorage();

// Storage for inquiry attachments
const createInquiryStorage = () => {
  if (hasCloudinaryConfig) {
    return new CloudinaryStorage({
      cloudinary: cloudinary,
      params: {
        folder: 'ambaturide/inquiries',
        allowed_formats: ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx'],
      },
    });
  } else {
    const uploadDir = path.join(__dirname, '../uploads/inquiries');
    fs.mkdirSync(uploadDir, { recursive: true });
    return multer.diskStorage({
      destination: uploadDir,
      filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
      },
    });
  }
};

const inquiryStorage = createInquiryStorage();

// Create multer upload instances
export const uploadProfilePicture = multer({ storage: profilePictureStorage });
export const uploadDriverLicense = multer({ storage: driverLicenseStorage });
export const uploadVehicleImage = multer({ storage: vehicleImageStorage });
export const uploadInquiry = multer({ storage: inquiryStorage, limits: { fileSize: 5 * 1024 * 1024 } });

// Combined upload for driver signup (license + vehicle)
export const uploadDriverSignup = multer({
  storage: hasCloudinaryConfig ? new CloudinaryStorage({
    cloudinary: cloudinary,
    params: async (req, file) => {
      const folder = file.fieldname === 'licenseImage' 
        ? 'ambaturide/driver-license' 
        : 'ambaturide/vehicle-images';
      return {
        folder,
        allowed_formats: ['jpg', 'jpeg', 'png'],
      };
    },
  }) : multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = file.fieldname === 'licenseImage' 
        ? path.join(__dirname, '../uploads/driver-license')
        : path.join(__dirname, '../uploads/vehicle-images');
      fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (req, file, cb) => {
      cb(null, Date.now() + path.extname(file.originalname));
    },
  }),
});

// Helper to delete image from Cloudinary
export const deleteFromCloudinary = async (publicId) => {
  try {
    if (publicId) {
      await cloudinary.uploader.destroy(publicId);
    }
  } catch (error) {
    console.error('Error deleting from Cloudinary:', error);
  }
};

// Extract public_id from Cloudinary URL
export const getPublicIdFromUrl = (url) => {
  if (!url) return null;
  const matches = url.match(/\/v\d+\/(.+)\.\w+$/);
  return matches ? matches[1] : null;
};

export default cloudinary;
