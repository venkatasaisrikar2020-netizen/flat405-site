// The join page moved. The invite's code stays after #, so no site gets to see it.
location.replace('https://joinevenly.pages.dev/join/' + (/^#[a-f0-9]{16,64}(\.none)?$/.test(location.hash) ? location.hash : ''));
