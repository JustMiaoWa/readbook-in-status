const fs = require('fs');
const state = require('./state');

async function loadPagesFromFile(filePath) {
	const rawContent = await fs.promises.readFile(filePath, 'utf8');
	state.pages = [];
	const size = state.pageSize;
	// 在分页之前去掉空格和换行等空白字符，避免分页时出现“丢字”现象
	const content = rawContent.replace(/[\s]+/g, '');
	if (content && content.length > 0) {
		for (let i = 0; i < content.length; i += size) {
			state.pages.push(content.slice(i, i + size));
		}
	}
	if (state.pages.length === 0) {
		state.pages.push('');
	}
}

async function reloadCurrentFilePages(onShowText, onShowHello) {
	if (!state.currentReadingFile) {
		return;
	}
	try {
		await loadPagesFromFile(state.currentReadingFile);
		state.currentPageIndex = Math.min(state.currentPageIndex, state.pages.length - 1);
		if (state.currentPageIndex < 0) state.currentPageIndex = 0;
		if (state.isShowingText) {
			onShowText?.();
		} else {
			onShowHello?.();
		}
	} catch (err) {
		console.error('重新加载文件失败', err);
	}
}

module.exports = {
	loadPagesFromFile,
	reloadCurrentFilePages
};


