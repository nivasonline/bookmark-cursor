import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { bookmarkUpdateSchema } from '@/lib/validators';
import { ZodError } from 'zod';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const bookmark = await prisma.bookmark.findUnique({
      where: { id: params.id },
    });

    if (!bookmark) {
      return NextResponse.json({ success: false, error: 'Bookmark not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: bookmark });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: 'Failed to fetch bookmark' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const validated = bookmarkUpdateSchema.parse(body);

    const existing = await prisma.bookmark.findUnique({
      where: { id: params.id },
    });

    if (!existing) {
      return NextResponse.json({ success: false, error: 'Bookmark not found' }, { status: 404 });
    }

    // If URL is changing, check uniqueness
    if (validated.url && validated.url !== existing.url) {
      const urlConflict = await prisma.bookmark.findUnique({
        where: { url: validated.url },
      });
      if (urlConflict) {
        return NextResponse.json({ success: false, error: 'A bookmark with this URL already exists' }, { status: 400 });
      }
    }

    const updated = await prisma.bookmark.update({
      where: { id: params.id },
      data: validated,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    if (error instanceof ZodError) {
      const fieldErrors: Record<string, string> = {};
      error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      return NextResponse.json({ success: false, errors: fieldErrors }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: 'Failed to update bookmark' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.bookmark.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true, message: 'Bookmark deleted' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: 'Failed to delete bookmark' }, { status: 500 });
  }
}
