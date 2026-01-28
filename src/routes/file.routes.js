import { Router } from 'express';
import ensureAuthenticated from '../middleware/auth.js';
import * as fileController from '../controllers/file.controller.js';
import upload from '../config/multer.js';
import { folderValidationRules, folderValidate, fileValidationRules, fileValidate } from '../validators/file.validator.js';

const router = Router();

router.use(ensureAuthenticated);

router.get('/folder', fileController.createFolderGet);
router.get('/upload', fileController.uploadFileGet);
router.post('/folder', folderValidationRules, folderValidate, fileController.createFolderPost);
router.post('/upload', upload.single('file'), fileValidationRules, fileValidate, fileController.uploadFilePost);
router.get('/folders/:id', fileController.viewFolder);
router.get('/folders/:id/edit', fileController.editFolderGet);
router.post('/folders/:id/edit', folderValidationRules, folderValidate, fileController.editFolderPost);
router.post('/folders/:id/delete', fileController.deleteFolderPost);
router.post('/:id/delete', fileController.deleteFilePost);

export default router;
