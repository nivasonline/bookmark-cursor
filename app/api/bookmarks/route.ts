import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { bookmarkSchema } from '@/lib/validators';
import { ZodError } from 'zod';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('q')?.trim().toLowerCase() || '';
    const tag = searchParams.get('tag')?.trim().toLowerCase() || '';
    const favorite = searchParams.get('favorite');
    const archived = searchParams.get('archived');

    const where: any = {};

    if (favorite === 'true') {
      where.favorite = true;
    }

    if (archived === 'true') {
      where.archived = true;
    } else if (archived === 'false' || (!archived && !favorite)) {
      // By default hide archived unless explicitly requested
      where.archived = false;
    }

    if (tag) {
      where.tags = {
        contains: tag,
      };
    }

    let bookmarks = await prisma.bookmark.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    if (search) {
      bookmarks = bookmarks.filter((bm) => {
        const titleMatch = bm.title.toLowerCase().includes(search);
        const urlMatch = bm.url.toLowerCase().includes(search);
        const notesMatch = bm.notes ? bm.notes.toLowerCase().includes(search) : false;
        const tagsMatch = bm.tags ? bm.tags.toLowerCase().includes(search) : false;
        return titleMatch || urlMatch || notesMatch || tagsMatch;
      });
    }

    return NextResponse.json({ success: true, data: bookmarks, count: bookmarks.length });
  } catch (error: any) {
    console.error('Error fetching bookmarks:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch bookmarks' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = bookmarkSchema.parse(body);

    // Check for duplicate URL
    const existing = await prisma.bookmark.findUnique({
      where: { url: validated.url },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'A bookmark with this URL already exists in your vault' },
        { status: 400 }
      );
    }

    const bookmark = await prisma.bookmark.create({
      data: {
        url: validated.url,
        title: validated.title,
        description: validated.description || null,
        notes: validated.notes || null,
        tags: validated.tags,
      },
    });

    return NextResponse.json({ success: true, data: bookmark }, { status: 201 });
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
    console.error('Error creating bookmark:', error);
    return NextResponse.json({ success: false, error: error.message || 'Failed to create bookmark' }, { status: 500 });
  }
}
