import { matchedData } from 'express-validator';
import prisma from '../db.js';
import supabase from '../config/supabaseClient.js';
import getBreadcrumbs from '../utils/breadcrumbs.js';

const createFolderGet = (req, res) => {
  const referer = req.get('Referer');
  const data = { title: 'Create Folder', user: req.user, errors: [], referer };
  res.render('files/createFolder', data);
}

async function editFolderGet(req, res) {
  const folderId = parseInt(req.params.id, 10);
  const folder   = await prisma.folder.findUnique({ where: { id: folderId } });
  
  const data = { title: 'Edit Folder', user: req.user, folder, errors: [] };
  res.render('files/editFolder', data);
}

const uploadFileGet = (req, res) => {
  const referer = req.get('Referer');
  const data = { title: 'Upload File', user: req.user, referer };
  res.render('files/uploadFile', data);
}

async function createFolderPost(req, res) {
  const referer = req.body.referer
  
  if (req.validationErrors?.length) {
    const data = { title: 'Create Folder', user: req.user, errors: req.validationErrors, referer };
    res.render('files/createFolder', data);
  }

  const { folderName, parentId } = matchedData(req);
  const userId                   = req.user.id;

  let resolvedParentId = parentId || null;
  if (!resolvedParentId && referer) {
    const match = referer.match(/\/files\/folders\/(\d+)/);
    if (match) {
      resolvedParentId = parseInt(match[1], 10);
    }
  }

  try {
    const newFolder = await prisma.folder.create({
      data: {
        name: folderName,
        ownerId: userId,
        parentId: resolvedParentId
      }
    });

    if (resolvedParentId) return res.redirect(`/files/folders/${resolvedParentId}`);
    return res.redirect('/');
  } catch (err) {
    console.error(err);
    const data = { title: 'Create Folder', user: req.user, errors: [{ msg: 'Failed to create folder' }] };
    res.render('files/createFolder', data);
  }
}

async function editFolderPost(req, res) {
  const folderId = parseInt(req.params.id, 10);
  const userId   = req.user.id;

  if (req.validationErrors?.length) {
    const data = { title: 'Edit Folder', user: req.user, folder: { id: folderId, name: req.body.folderName }, errors: [] };
    res.render('files/editFolder', data);
  }

  const { folderName } = matchedData(req);

  try {
    const updatedFolder = await prisma.folder.update({
      where: { id: folderId },
      data: { name: folderName }
    });

    if (updatedFolder.ownerId !== userId) {
      return res.status(403).send("Access denied");
    }

    res.redirect(`/files/folders/${folderId}`);
  } catch (err) {
    console.error(err);
    const data = { title: 'Edit Folder', user: req.user, folder: { id: folderId, name: req.body.folderName }, errors: [{ msg: 'Failed to update folder' }] };
    res.render('files/editFolder', data);
  }
}

async function deleteFolderPost(req, res) {
  const folderId = parseInt(req.params.id, 10);
  const userId   = req.user.id;

  try {
    const folder = await prisma.folder.findUnique({ where: { id: folderId } });

    if (!folder || folder.ownerId !== userId) {
      return res.status(403).send("Access denied");
    }

    const parentId = folder.parentId;
    await prisma.folder.delete({ where: { id: folderId } });

    if (parentId) return res.redirect(`/files/folders/${parentId}`);
    return res.redirect('/');
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
}

async function uploadFilePost(req, res) {
  const referer = req.body.referer;
  
  if (req.validationErrors?.length) {
    const data = { title: 'Upload File', user: req.user, errors: req.validationErrors, referer };
    res.render('files/uploadFile', data);
  }

  const userId  = req.user.id;
  const file    = req.file;
  let folderId  = req.body.folderId || null;

  if (!folderId && referer) {
    const match = referer.match(/\/files\/folders\/(\d+)/);
    if (match) {
      folderId = parseInt(match[1], 10);
    }
  }
  
  if (!file) {
    const data = { title: 'Upload File', user: req.user, errors: [{ msg: 'No file uploaded' }], referer };
    return res.render('files/uploadFile', data);
  }

  try {
    const { data: uploaded, error } = await supabase.storage
      .from('uploads')
      .upload(`${userId}/${Date.now()}_${file.originalname}`, file.buffer, {
        contentType: file.mimetype,
        upsert: false
      });

    if (error) throw error;

    const newFile = await prisma.file.create({
      data: {
        name: file.originalname,
        storagePath: uploaded.path,
        mimeType: file.mimetype,
        size: file.size,
        ownerId: userId,
        folderId
      }
    });

    if (newFile.folderId) return res.redirect(`/files/folders/${folderId}`);
    return res.redirect('/');
  } catch (err) {
    console.error(err);
    const data = { title: 'Upload File', user: req.user, errors: [{ msg: 'Failed to upload file' }], referer };
    res.render('files/uploadFile', data);
  }
}

async function viewFolder(req, res) {
  const folderId = parseInt(req.params.id, 10);
  const userId   = req.user.id;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        folders: {
          where: { id: folderId },
          include: { children: true, files: true }
        }
      }
    })

    const folder = user?.folders[0];
    if (!folder) {
      return res.status(403).send("Access denied");
    }

    const breadcrumbs = await getBreadcrumbs(folderId);
    const filesWithUrls = await Promise.all(
      folder.files.map(async file => {
        const { data, error } = await supabase.storage
          .from('uploads')
          .createSignedUrl(file.storagePath, 300);
        if (error) {
          console.error(error);
          return { ...file, signedUrl: null };
        }
        return { ...file, signedUrl: data.signedUrl };
      })
    );

    const data = { title: folder.name, user: req.user, folder, children: folder.children, files: filesWithUrls, breadcrumbs };
    res.render('files/folderView', data);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error loading folder");
  }
}

async function deleteFilePost(req, res) {
  const fileId = parseInt(req.params.id, 10);
  const userId = req.user.id;

  try {
    const file = await prisma.file.findUnique({ where: { id: fileId } });

    if (!file || file.ownerId !== userId) {
      return res.status(403).send("Access denied");
    }

    const { error } = await supabase.storage.from('uploads').remove([file.storagePath]);
    if (error) throw error;

    await prisma.file.delete({ where: { id: fileId } });

    if (file.folderId) {
      return res.redirect(`/files/folders/${file.folderId}`);
    } else {
      return res.redirect('/');
    }
  } catch (err) {
    console.error(err);
    res.status(500).send("Failed to delete file");
  }
}

export {
  createFolderGet,
  editFolderGet,
  uploadFileGet,
  createFolderPost,
  editFolderPost,
  uploadFilePost,
  deleteFolderPost,
  deleteFilePost,
  viewFolder
}
