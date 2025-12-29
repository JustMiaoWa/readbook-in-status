const vscode = require('vscode');
const state = require('./src/state');
const { getConfiguredPageSize } = require('./src/config');
const { loadPagesFromFile, reloadCurrentFilePages } = require('./src/pagination');
const { saveProgress, restoreProgress } = require('./src/persistence');
const { createStatusBar, updateStatusBar, showHello } = require('./src/statusBar');
const ReadbookViewProvider = require('./src/viewProvider');

async function handlePickFile() {
	const result = await vscode.window.showOpenDialog({
		canSelectMany: false,
		openLabel: '选择要阅读的 TXT 文件',
		filters: {
			'Text Files': ['txt']
		}
	});
	if (!result || result.length === 0) {
		return;
	}

	const fileUri = result[0];
	state.currentReadingFile = fileUri.fsPath;
	state.currentPageIndex = 0;
	try {
		await loadPagesFromFile(fileUri.fsPath);
		state.provider?.update();
		updateStatusBar(saveProgress);
		saveProgress();
	} catch (err) {
		console.error('读取文件失败', err);
		vscode.window.showErrorMessage('读取文件失败');
	}
}

function openOverviewPanel(viewType, title) {
	const panel = vscode.window.createWebviewPanel(
		viewType,
		title,
		vscode.ViewColumn.Beside,
		{ enableScripts: false }
	);
	panel.webview.html = '<!DOCTYPE html><html lang="zh-CN"><body><h1>helloworld</h1></body></html>';
}

function registerCommands(context) {
	const cmdPageUp = vscode.commands.registerCommand('readbook.pageUp', () => {
		if (state.pages.length === 0) {
			vscode.window.showInformationMessage('没有可翻页的内容');
			return;
		}
		if (state.currentPageIndex === 0) {
			vscode.window.showInformationMessage('这已经是第一页');
			return;
		}
		state.currentPageIndex -= 1;
		updateStatusBar(saveProgress);
		saveProgress();
	});

	const cmdPageDown = vscode.commands.registerCommand('readbook.pageDown', () => {
		if (state.pages.length === 0) {
			vscode.window.showInformationMessage('没有可翻页的内容');
			return;
		}
		if (state.currentPageIndex >= state.pages.length - 1) {
			vscode.window.showInformationMessage('这已经是最后一页');
			return;
		}
		state.currentPageIndex += 1;
		updateStatusBar(saveProgress);
		saveProgress();
	});

	const cmdToggleStatusBar = vscode.commands.registerCommand('readbook.toggleStatusBar', () => {
		if (!state.statusBarItem || state.pages.length === 0) {
			vscode.window.showInformationMessage('没有可切换的内容');
			return;
		}
		if (state.isShowingText) {
			showHello(saveProgress);
		} else {
			updateStatusBar(saveProgress);
		}
	});

	context.subscriptions.push(cmdPageUp, cmdPageDown, cmdToggleStatusBar);
}

/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
	console.log('Congratulations, your extension "readbook" is now active!');

	state.context = context;
	state.pageSize = getConfiguredPageSize();

	state.provider = new ReadbookViewProvider({
		getCurrentPath: () => state.currentReadingFile,
		onPickFile: handlePickFile,
		onShowBookOverview: () => openOverviewPanel('readbook.bookOverview', '本书总览'),
		onShowAllOverview: () => openOverviewPanel('readbook.allOverview', '全书总览')
	});

	context.subscriptions.push(
		vscode.window.registerWebviewViewProvider('readbook.readView', state.provider)
	);

	createStatusBar(context);

	const cfgListener = vscode.workspace.onDidChangeConfiguration(event => {
		if (event.affectsConfiguration('readbook.pageSize')) {
			state.pageSize = getConfiguredPageSize();
			reloadCurrentFilePages(
				() => updateStatusBar(saveProgress),
				() => showHello(saveProgress)
			);
		}
	});
	context.subscriptions.push(cfgListener);

	restoreProgress({
		onUpdatePath: () => state.provider?.update(),
		onShowText: () => updateStatusBar(saveProgress),
		onShowHello: () => showHello(saveProgress)
	});

	registerCommands(context);
}

function deactivate() {}

module.exports = {
	activate,
	deactivate
};
