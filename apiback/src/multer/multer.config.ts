import { diskStorage } from 'multer';
import { v4 as uuidv4 } from 'uuid';

export const multerConfig = {
  storage: diskStorage({
    destination: (req, file, cb) => {
      // cb(null, '../upload/attachment');
     cb(null, '/var/www/html/burger-craft/erp-dean-soft/upload/attachment');
    },
    filename: (req, file, cb) => {
      let filetype = '';
      if (file.mimetype === 'image/png') {
        filetype = 'png';
      }
      if (file.mimetype === 'image/jpeg') {
        filetype = 'jpg';
      }
      if (file.mimetype === 'image/jpg') {
        filetype = 'jpg';
      }
      if (file.mimetype === 'image/gif') {
        filetype = 'gif';
      }
      if (file.mimetype === 'image/webp') {
        filetype = 'webp';
      }
      if (file.mimetype === 'video/mp4') {
        filetype = 'mp4';
      }
      if (file.mimetype === 'application/pdf') {
        filetype = 'pdf';
      }
      cb(null, 'file-' + uuidv4() + '.' + filetype);
    },
  }),
};
