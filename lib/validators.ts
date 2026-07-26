import { z } from 'zod';

export const bookmarkSchema = z.object({
  url: z
    .string()
    .min(1, 'URL is required')
    .refine(
      (val) => {
        try {
          // Normalize URL with protocol if missing before testing
          const urlToTest = val.startsWith('http://') || val.startsWith('https://') ? val : `https://${val}`;
          new URL(urlToTest);
          return true;
        } catch {
          return false;
        }
      },
      { message: 'Please enter a valid URL (e.g. https://example.com)' }
    )
    .transform((val) => (val.startsWith('http://') || val.startsWith('https://') ? val : `https://${val}`)),
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title must be under 200 characters'),
  description: z.string().trim().optional().nullable(),
  notes: z.string().trim().optional().nullable(),
  tags: z
    .string()
    .transform((val) =>
      val
        ? val
            .split(',')
            .map((t) => t.trim().toLowerCase())
            .filter((t) => t.length > 0)
            .join(',')
        : ''
    )
    .optional()
    .default(''),
});

export const bookmarkUpdateSchema = bookmarkSchema.partial().extend({
  favorite: z.boolean().optional(),
  archived: z.boolean().optional(),
});

export type BookmarkInput = z.infer<typeof bookmarkSchema>;
export type BookmarkUpdateInput = z.infer<typeof bookmarkUpdateSchema>;
