# AI Finance archive import

Login AI imports the versioned AI Finance `.tar.gz` archive before the Astro
build. The importer accepts only regular USTAR files approved by `manifest.json`
and checks each article and image digest before writing it.

## CI configuration

Set the repository variable `AF_ARTICLE_ARCHIVE_URL` to an HTTPS URL for the
current versioned archive. If the archive endpoint requires a bearer token, set
the repository secret `AF_ARTICLE_ARCHIVE_TOKEN`. Neither value is written to
the repository or importer journal.

Both SSG workflows run this command after `npm ci` and before `npm run build`:

~~~sh
npm run articles:import:ai-finance
~~~

An unset URL skips the import and keeps the previous imported articles. A
configured URL that cannot be fetched or validated fails the workflow before
the site build, so the deploy cannot silently use an invalid archive.

## Local development

The article generator defaults to the sibling data directory
`../ai-finance-data/generated/articles`. To expose that output to the content
loader, run:

~~~sh
npm run articles:link:ai-finance
~~~

The command creates ignored `articles/ai-finance` and
`assets/images/articles/ai-finance` links. Windows uses directory junctions;
POSIX systems use symlinks. Set `AF_ARTICLE_BUNDLE_DIR` when the generated
bundle lives elsewhere. Existing directories and links to other targets are
left untouched and cause the command to stop with an error.

CI imports flat article files into `articles/` and images into
`assets/images/articles/`; it does not need the local links or a sibling
checkout. Imported files are ignored by Git and tracked by the local ownership
marker `content/feeds/ai-finance-import.json`, which lets later imports replace
or remove only files from the previous AI Finance bundle.
