/**
 * Text wrapping for the OG image, shared by the image generator and the
 * admin form, so the form can warn when the image will cut a text.
 */

export interface OgImageTextLayout {
	maxChars: number;
	maxLines: number;
}

export const ogImageTitleLayout: OgImageTextLayout = { maxChars: 24, maxLines: 2 };
export const ogImageSubtitleLayout: OgImageTextLayout = { maxChars: 58, maxLines: 3 };

function truncateLine(line: string, maxChars: number) {
	if (line.length <= maxChars) {
		return line;
	}

	return `${line.slice(0, maxChars - 1).trimEnd()}…`;
}

/**
 * Splits `text` into at most `maxLines` lines of `maxChars` characters.
 * `truncated` is true when part of the text did not fit and was replaced by "…".
 */
export function wrapOgImageText(text: string, { maxChars, maxLines }: OgImageTextLayout) {
	const words = text.trim().replace(/\s+/g, ' ').split(' ').filter(Boolean);
	const lines: string[] = [];
	let truncated = false;

	for (const word of words) {
		const currentLine = lines.at(-1);

		if (!currentLine) {
			lines.push(truncateLine(word, maxChars));
			truncated ||= word.length > maxChars;
			continue;
		}

		const candidate = `${currentLine} ${word}`;

		if (candidate.length <= maxChars) {
			lines[lines.length - 1] = candidate;
			continue;
		}

		if (lines.length === maxLines) {
			lines[lines.length - 1] = truncateLine(candidate, maxChars);
			truncated = true;
			break;
		}

		lines.push(truncateLine(word, maxChars));
		truncated ||= word.length > maxChars;
	}

	return { lines, truncated };
}
