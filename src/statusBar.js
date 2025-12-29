const vscode = require('vscode');
const state = require('./state');

function createStatusBar(context) {
	state.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
	context.subscriptions.push(state.statusBarItem);
	return state.statusBarItem;
}

function updateStatusBar(saveProgress) {
	if (!state.statusBarItem || state.pages.length === 0) {
		return;
	}
	const total = state.pages.length;
	const current = state.currentPageIndex + 1;
	state.statusBarItem.text = `page ${current}/${total} ${state.pages[state.currentPageIndex]}`;
	state.statusBarItem.show();
	state.isShowingText = true;
	saveProgress?.();
}

function showHello(saveProgress) {
	if (!state.statusBarItem) {
		return;
	}
	state.statusBarItem.text = 'helloworld';
	state.statusBarItem.show();
	state.isShowingText = false;
	saveProgress?.();
}

module.exports = {
	createStatusBar,
	updateStatusBar,
	showHello
};


