import { test } from '@japa/runner';
import { ogImageTitleLayout, wrapOgImageText } from '../../../shared/og_image_text.js';

test.group('OG image text', () => {
	test('reports a title as truncated only when its words do not fit', ({ assert }) => {
		// 49 characters, but each 24-character word fills one line exactly.
		const fits = wrapOgImageText('abcdefghijklmnopqrstuvwx abcdefghijklmnopqrstuvwx', ogImageTitleLayout);
		assert.isFalse(fits.truncated);
		assert.deepEqual(fits.lines, ['abcdefghijklmnopqrstuvwx', 'abcdefghijklmnopqrstuvwx']);

		// 47 characters, but word wrapping leaves no room for the last word.
		const cut = wrapOgImageText('abcdefghijklmnopqrst uvwxyzabcdefghijklmnop qr', ogImageTitleLayout);
		assert.isTrue(cut.truncated);
		assert.equal(cut.lines[1], 'uvwxyzabcdefghijklmnop…');
	});
});
