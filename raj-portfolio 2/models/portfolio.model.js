const db = require('../config/database');

const getPortfolio = () => {
	const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get() || {};

	const skillGroups = db
		.prepare('SELECT id, name FROM skill_groups ORDER BY sort_order, id')
		.all();
	const skills = skillGroups.map((group) => ({
		group: group.name,
		items: db
			.prepare(
				'SELECT name FROM skills WHERE group_id = ? ORDER BY sort_order, id',
			)
			.all(group.id)
			.map((skill) => skill.name),
	}));

	const facts = db
		.prepare('SELECT label, value FROM facts ORDER BY sort_order, id')
		.all();

	const projects = db
		.prepare(
			'SELECT id, title, description, github, live_demo AS liveDemo, featured FROM projects ORDER BY sort_order, id',
		)
		.all()
		.map((project) => ({
			...project,
			technologies: db
				.prepare(
					`SELECT t.name
       FROM technologies t
       JOIN project_technologies pt ON pt.technology_id = t.id
       WHERE pt.project_id = ?
       ORDER BY pt.sort_order, t.name`,
				)
				.all(project.id)
				.map((technology) => technology.name),
		}));

	const education = db
		.prepare(
			'SELECT title, place, period, done FROM education ORDER BY sort_order, id',
		)
		.all();
	const certificates = db
		.prepare(
			'SELECT title, issuer, date FROM certificates ORDER BY sort_order, id',
		)
		.all();

	return { profile, skills, facts, projects, education, certificates };
};

const addMessage = ({ name, email, subject, message }) =>
	db
		.prepare(
			'INSERT INTO messages(name, email, subject, message) VALUES(?, ?, ?, ?)',
		)
		.run(name, email, subject, message);

const listMessages = () =>
	db
		.prepare(
			'SELECT id, name, email, subject, message, is_read, created_at FROM messages ORDER BY created_at DESC, id DESC',
		)
		.all();

const messageStats = () => ({
	total: db.prepare('SELECT COUNT(*) n FROM messages').get().n,
	unread: db.prepare('SELECT COUNT(*) n FROM messages WHERE is_read = 0').get()
		.n,
});

const setMessageRead = (id, read) =>
	db
		.prepare('UPDATE messages SET is_read = ? WHERE id = ?')
		.run(read ? 1 : 0, id).changes > 0;

const deleteMessage = (id) =>
	db.prepare('DELETE FROM messages WHERE id = ?').run(id).changes > 0;

const logResumeDownload = () =>
	db
		.prepare(
			'INSERT INTO resume_downloads(created_at) VALUES(CURRENT_TIMESTAMP)',
		)
		.run();

const resumeDownloads = () =>
	db.prepare('SELECT COUNT(*) n FROM resume_downloads').get().n;

module.exports = {
	getPortfolio,
	addMessage,
	listMessages,
	messageStats,
	setMessageRead,
	deleteMessage,
	logResumeDownload,
	resumeDownloads,
};
