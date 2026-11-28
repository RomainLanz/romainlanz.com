import { inject } from '@adonisjs/core';
import { parsePublishedAt } from '#articles/actions/published_at';
import { ArticleRepository } from '#articles/repositories/article_repository';
import { MarkdownCompiler } from '#articles/services/markdown_compiler';
import { err, ok, type Result } from '#core/result';

interface UpdateArticleInput {
	id: string;
	title: string;
	summary: string;
	ogImageTitle: string | null;
	slug: string;
	markdownContent: string;
	publishedAt: string | undefined;
	categoryId: string;
	tagIds: string[];
}

export type UpdateArticleError = {
	type: 'article_not_found';
};

@inject()
export class UpdateArticle {
	constructor(
		private repository: ArticleRepository,
		private markdownCompiler: MarkdownCompiler,
	) {}

	async execute(input: UpdateArticleInput): Promise<Result<void, UpdateArticleError>> {
		const markdownHtml = await this.markdownCompiler.toHtml(input.markdownContent);

		const updated = await this.repository.update({
			id: input.id,
			title: input.title,
			summary: input.summary,
			ogImageTitle: input.ogImageTitle,
			slug: input.slug,
			contentHtml: markdownHtml.toString(),
			contentMarkdown: input.markdownContent,
			readingTime: Math.ceil((input.markdownContent.split(' ').length || 0) / 238),
			publishedAt: parsePublishedAt(input.publishedAt),
			categoryId: input.categoryId,
			tagIds: input.tagIds,
		});

		if (!updated) {
			return err({ type: 'article_not_found' });
		}

		return ok(undefined);
	}
}
