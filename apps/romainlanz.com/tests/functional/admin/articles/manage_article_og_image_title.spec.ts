import { test } from '@japa/runner';
import { UserRepository } from '#identity/repositories/user_repository';
import { db } from '#shared/services/db';
import { migrateDatabase, truncateDatabase } from '#tests/database_test_utils';
import { AdminFactory, ArticleFactory, CategoryFactory } from '#tests/factories/index';

const userRepository = new UserRepository();

test.group('Admin article OG image title', (group) => {
	group.each.setup(async () => {
		await migrateDatabase();
		await truncateDatabase();
	});

	test('stores the OG image title, and clears it when left empty', async ({ client, assert }) => {
		const record = await AdminFactory.create();
		const admin = (await userRepository.findUserByEmail(record.email))!;
		const category = await CategoryFactory.create();
		const article = await ArticleFactory.for('category', category).create();

		const update = (ogImageTitle: string) =>
			client
				.put(`/admin/articles/${article.id}`)
				.loginAs(admin)
				.withCsrfToken()
				.redirects(0)
				.header('referer', `/admin/articles/${article.id}/edit`)
				.json({
					title: 'Un titre bien trop long pour tenir sur l’image OG',
					summary: 'Un résumé de cet article',
					ogImageTitle,
					markdownContent: 'Le contenu de cet article',
					slug: article.slug,
					publishedAt: '',
					categoryId: category.id,
					tagIds: [],
				});

		const findOgImageTitle = async () =>
			(await db.selectFrom('articles').select('og_image_title').where('id', '=', article.id).executeTakeFirstOrThrow())
				.og_image_title;

		(await update('  Titre court  ')).assertStatus(302);
		assert.equal(await findOgImageTitle(), 'Titre court');

		(await update('')).assertStatus(302);
		assert.isNull(await findOgImageTitle());
	});
});
