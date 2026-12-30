import { list } from "@vercel/blob";

const imagePath = /\.(apng|avif|bmp|gif|heic|heif|jpe?g|png|svg|webp)$/i;
const prefix = "Images/homepage/";

export async function GET() {
  try {
    const images: { pathname: string; url: string }[] = [];
    let cursor: string | undefined;

    do {
      const page = await list({ prefix, cursor, limit: 1000 });
      images.push(
        ...page.blobs
          .filter((blob) => imagePath.test(blob.pathname))
          .map(({ pathname, url }) => ({ pathname, url })),
      );

      if (page.hasMore && !page.cursor) {
        throw new Error("Blob gallery pagination did not return a cursor.");
      }
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);

    images.sort((left, right) =>
      left.pathname.localeCompare(right.pathname, undefined, { numeric: true, sensitivity: "base" }),
    );

    return Response.json(
      { images },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Could not list the Vercel Blob family gallery.", error);
    return Response.json(
      { error: "The family photo gallery is temporarily unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
