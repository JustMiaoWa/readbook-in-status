const fs = require('fs');
const state = require('./state');
const { loadPagesFromFile } = require('./pagination');

function saveProgress() {
	if (!state.context) {
		return;
	}
	state.context.globalState.update('readbook.currentFile', state.currentReadingFile);
	state.context.globalState.update('readbook.currentPageIndex', state.currentPageIndex);
	state.context.globalState.update('readbook.isShowingText', state.isShowingText);
}

async function restoreProgress({ onUpdatePath, onShowText, onShowHello }) {
	if (!state.context) {
		return;
	}
	const savedFile = state.context.globalState.get('readbook.currentFile');
	const savedPageIndex = state.context.globalState.get('readbook.currentPageIndex', 0);
	const savedIsShowingText = state.context.globalState.get('readbook.isShowingText', true);

	if (!savedFile || typeof savedFile !== 'string') {
		return;
	}

	try {
		await fs.promises.access(savedFile, fs.constants.F_OK);
	} catch {
		state.context.globalState.update('readbook.currentFile', undefined);
		return;
	}

	state.currentReadingFile = savedFile;

	try {
		await loadPagesFromFile(savedFile);
		state.currentPageIndex = Math.max(0, Math.min(savedPageIndex, state.pages.length - 1));
		state.isShowingText = savedIsShowingText;

		onUpdatePath?.();

		if (state.isShowingText) {
			onShowText?.();
		} else {
			onShowHello?.();
		}
	} catch (err) {
		console.error('恢复文件失败', err);
		state.context.globalState.update('readbook.currentFile', undefined);
	}
}

module.exports = {
	saveProgress,
	restoreProgress
};


