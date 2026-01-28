import prisma from '../db.js';
import supabase from '../config/supabaseClient.js';

async function homeGet(req, res) {
  const userId = req.user.id;

  const folders = await prisma.folder.findMany({
    where: { ownerId: userId, parentId: null }
  })

  const files = await prisma.file.findMany({
    where: { ownerId: userId, folderId: null }
  })

  const filesWithUrls = await Promise.all(
    files.map(async file => {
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

  const data = { title: 'Home', user: req.user || null, breadcrumbs: [], folders, filesWithUrls };
  res.render('home/home', data);
}

export {
  homeGet
}
