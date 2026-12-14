import { App, PluginSettingTab, SettingDefinitionItem } from 'obsidian';
import MyPlugin from './main';

/** The settings this plugin saves. */
export interface MyPluginSettings {
	/** An example text setting. */
	mySetting: string;
}

/** The value of each setting until the user changes it. */
export const DEFAULT_SETTINGS: MyPluginSettings = {
	mySetting: 'default',
};

/** The plugin's tab in the Obsidian settings window. */
export class SampleSettingTab extends PluginSettingTab {
	plugin: MyPlugin;

	constructor(app: App, plugin: MyPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	/** Declares the tab's settings. Obsidian renders them and saves changes. */
	getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: 'Settings #1',
				desc: "It's a secret",
				control: {
					type: 'text',
					key: 'mySetting',
					placeholder: 'Enter your secret',
				},
			},
		];
	}
}
