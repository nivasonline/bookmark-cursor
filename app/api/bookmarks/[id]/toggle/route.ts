import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { action } = await request.json(); // action can be 'favorite' or 'archive'

    const bookmark = await prisma.bookmark.findUnique({
      where: { id: params.id },
    });

    if (!bookmark) {
      return NextResponse.json({ success: false, error: 'Bookmark not found' }, { status: 404 });
    }

    let updatedData: any = {};
    if (action === 'favorite') {
      updatedData.favorite = !bookmark.favorite;
    } else if (action === 'archive') {
      updatedData.archived = !bookmark.archived;
    } else {
      return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
    }

    const updated = await prisma.bookmark.update({
      where: { id: params.id },
      data: updatedData,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: 'Failed to update toggle state' }, { status: 500 });
  }
}
