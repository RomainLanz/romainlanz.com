import { readFile } from 'node:fs/promises';
import { assertExists } from '@adonisjs/core/helpers/assert';
import app from '@adonisjs/core/services/app';
import sharp, { type Sharp } from 'sharp';
import { ogImageSubtitleLayout, ogImageTitleLayout, wrapOgImageText } from '../../../shared/og_image_text.js';
import type { OgImageTextLayout } from '../../../shared/og_image_text.js';

function escapeXml(value: string) {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

function toTemplateLines(text: string, layout: OgImageTextLayout) {
	const { lines } = wrapOgImageText(text, layout);

	return Array.from({ length: layout.maxLines }, (_, index) => escapeXml(lines[index] ?? ''));
}

export class OgImageGeneratorService {
	static #template: string | null = null;

	async #loadTemplate() {
		OgImageGeneratorService.#template = await readFile(app.makePath('resources/og_template.svg'), 'utf-8');
	}

	async generate(title: string, subtitle: string): Promise<Sharp> {
		if (!OgImageGeneratorService.#template) {
			await this.#loadTemplate();
		}

		assertExists(OgImageGeneratorService.#template, 'Template should be loaded');

		const [title1, title2] = toTemplateLines(title, ogImageTitleLayout);
		const [subtitle1, subtitle2, subtitle3] = toTemplateLines(subtitle, ogImageSubtitleLayout);

		const generatedSvg = OgImageGeneratorService.#template
			.replace('{{ title }}', title1)
			.replace('{{ title2 }}', title2)
			.replace('{{ subtitle }}', subtitle1)
			.replace('{{ subtitle2 }}', subtitle2)
			.replace('{{ subtitle3 }}', subtitle3);

		return sharp(Buffer.from(generatedSvg)).resize(1200, 630).png();
	}
}
