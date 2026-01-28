import prisma from '../db.js';

async function getBreadcrumbs(folderId) {
  const breadcrumbs = [];

  let current = await prisma.folder.findUnique({
    where: { id: folderId },
    select: { id: true, name: true, parentId: true }
  });

  while (current) {
    breadcrumbs.unshift(current);
    if (!current.parentId) break;
    current = await prisma.folder.findUnique({
      where: { id: current.parentId },
      select: { id: true, name: true, parentId: true }
    });
  }

  return breadcrumbs;
}

export default getBreadcrumbs;
