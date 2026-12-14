import { App, PluginSettingTab, SettingDefinitionItem } from 'obsidian';
import type ObsidianSyncthing from './main';

/** The settings this plugin saves. */
export interface ObsidianSyncthingSettings {
	ignoreFile: string;
	tag: string;
	keepStale: boolean;
}

/** The value of each setting until the user changes it. */
export const DEFAULT_SETTINGS: ObsidianSyncthingSettings = {
	ignoreFile: '.stignore-shared',
	tag: 'shared',
	keepStale: false,
};

/** The plugin's tab in the Obsidian settings window. */
export class ObsidianSyncthingTab extends PluginSettingTab {
	plugin: ObsidianSyncthing;

	constructor(app: App, plugin: ObsidianSyncthing) {
		super(app, plugin);
		this.plugin = plugin;
	}

	/** Declares the tab's settings. Obsidian renders them and saves changes. */
	getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: 'Output ignore file',
				desc: 'Path of syncthing ignore file to generate.',
				control: {
					type: 'text',
					key: 'ignoreFile',
					placeholder: DEFAULT_SETTINGS.ignoreFile,
				},
			},
			{
				name: 'Tag',
				desc: 'Notes with this tag will generate an entry in the ignore file.',
				control: {
					type: 'text',
					key: 'tag',
					placeholder: DEFAULT_SETTINGS.tag,
				},
			},
			{
				name: 'Keep stale entries',
				desc: 'Toggle this on to only add to the ignore file, never remove.',
				control: {
					type: 'toggle',
					key: 'keepStale',
				},
			},
		];
	}
}
