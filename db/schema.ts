import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
export const reports = sqliteTable('reports', {
 id:text('id').primaryKey(), userId:text('user_id').notNull(), title:text('title').notNull(), mode:text('mode').notNull(), inputJson:text('input_json').notNull(), resultJson:text('result_json').notNull(), createdAt:integer('created_at').notNull()
}, t=>[index('reports_user_created').on(t.userId,t.createdAt)]);

export const blogPosts = sqliteTable('blog_posts', {
 id:text('id').primaryKey(),slug:text('slug').notNull().unique(),title:text('title').notNull(),excerpt:text('excerpt').notNull(),content:text('content').notNull(),category:text('category').notNull(),author:text('author').notNull(),coverImage:text('cover_image').notNull(),coverAlt:text('cover_alt').notNull(),status:text('status').notNull(),createdAt:integer('created_at').notNull(),updatedAt:integer('updated_at').notNull(),publishedAt:integer('published_at'),revision:integer('revision').notNull().default(1)
},t=>[index('blog_status_published').on(t.status,t.publishedAt)]);

export const authorProfiles=sqliteTable('author_profiles',{
 userId:text('user_id').primaryKey(),slug:text('slug').notNull().unique(),name:text('name').notNull(),bio:text('bio').notNull(),experience:text('experience').notNull(),expertise:text('expertise').notNull(),photo:text('photo').notNull(),linksJson:text('links_json').notNull(),published:integer('published',{mode:'boolean'}).notNull().default(false),updatedAt:integer('updated_at').notNull()
});
export const articleAuthors=sqliteTable('article_authors',{
 postId:text('post_id').primaryKey(),userId:text('user_id').notNull()
},t=>[index('article_author_user').on(t.userId)]);

export const adminLoginAttempts=sqliteTable('admin_login_attempts',{key:text('key').primaryKey(),attempts:integer('attempts').notNull(),expiresAt:integer('expires_at').notNull()});
