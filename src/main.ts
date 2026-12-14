import { Notice, Plugin } from 'obsidian';
import {
	DEFAULT_SETTINGS,
	ObsidianSyncthingSettings,
	ObsidianSyncthingTab,
} from './settings';

/**
 * The plugin's entry point. Obsidian creates one instance of this class
 * when the plugin is enabled and calls {@link ObsidianSyncthing.onload}.
 */
export default class ObsidianSyncthing extends Plugin {
	/** The current settings, loaded in {@link ObsidianSyncthing.onload}. */
	settings!: ObsidianSyncthingSettings;

	async sync() {
		const sharedFiles: string[] = [];

		const files = this.app.vault.getFiles();

		for (let i = 0; i < files.length; i++) {
			const file = files[i];
			if (file?.extension == 'md') {
				const cache = this.app.metadataCache.getFileCache(file);
				const properties = cache?.frontmatter;
				const raw: unknown = properties?.tags;
				const tags: unknown[] = Array.isArray(raw)
					? raw
					: typeof raw === 'string'
						? [raw]
						: [];
				if (this.settings.tag && tags.includes(this.settings.tag)) {
					sharedFiles.push(file.path);
				}
			}
		}
		const content = (await this.app.vault.adapter.exists(
			this.settings.ignoreFile,
		))
			? await this.app.vault.adapter.read(this.settings.ignoreFile)
			: '';
		const current = content
			.split(/\r?\n/)
			.filter((line) => line.startsWith('!/'))
			.map((line) => line.slice(2)); // strip !/
		const previous = this.settings.keepStale ? current : [];
		const combined = [...new Set([...sharedFiles, ...previous])].filter(
			(p) => p !== '',
		);
		const newContent = combined.map((p) => `!/${p}`).join('\n');
		await this.app.vault.adapter.write(
			this.settings.ignoreFile,
			newContent,
		);
		new Notice(`Refreshed ignore files (${combined.length} entries)`);
	}

	/**
	 * Called when the plugin is enabled. Register commands, views and
	 * event handlers here, so Obsidian can remove them when the plugin
	 * is disabled.
	 */
	async onload() {
		await this.loadSettings();

		this.addCommand({
			id: 'refresh',
			name: 'Refresh syncthing ignore files',
			callback: () => {
				void this.sync();
			},
		});

		// // Wait until the workspace layout is ready so it doesn't fire on startup
		// this.app.workspace.onLayoutReady(() => {
		// 	this.registerEvent(
		// 		this.app.vault.on('modify', (file) => {
		// 			if (file instanceof TFile) {
		// 				// Your custom logic here
		// 			}
		// 		}),
		// 	);
		// });

		// This adds a settings tab so the user can configure various aspects of the plugin
		this.addSettingTab(new ObsidianSyncthingTab(this.app, this));
	}

	/**
	 * Called when the plugin is disabled. Anything registered with the
	 * `register*` helpers is cleaned up automatically.
	 */
	onunload() {}

	/**
	 * Loads the saved settings, filling in a default for every value that
	 * has not been saved yet.
	 */
	async loadSettings() {
		this.settings = Object.assign(
			{},
			DEFAULT_SETTINGS,
			(await this.loadData()) as Partial<ObsidianSyncthingSettings>,
		);
	}

	/** Saves the current settings to the plugin's `data.json`. */
	async saveSettings() {
		await this.saveData(this.settings);
	}
}
