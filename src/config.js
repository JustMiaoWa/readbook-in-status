const vscode = require('vscode');

const DEFAULT_PAGE_SIZE = 45;

function getConfiguredPageSize() {
	const cfg = vscode.workspace.getConfiguration('readbook');
	const val = cfg.get('pageSize', DEFAULT_PAGE_SIZE);
	if (typeof val !== 'number' || Number.isNaN(val)) {
		return DEFAULT_PAGE_SIZE;
	}
	// Clamp to keep experience predictable
	return Math.max(1, Math.min(2000, Math.floor(val)));
}

module.exports = {
	DEFAULT_PAGE_SIZE,
	getConfiguredPageSize
};


