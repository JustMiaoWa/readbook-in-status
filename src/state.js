const { DEFAULT_PAGE_SIZE } = require('./config');

const state = {
	currentReadingFile: null,
	pages: [],
	currentPageIndex: 0,
	isShowingText: false,
	pageSize: DEFAULT_PAGE_SIZE,
	statusBarItem: null,
	context: null,
	provider: null
};

module.exports = state;


