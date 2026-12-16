# Arsalan Abro | Portfolio

A responsive portfolio presenting Arsalan Abro's independent software projects, experience, education, skills, certifications, and contact details. Portfolio content is maintained in `content/portfolio.json`.

## Local development

Requires Node.js 22 LTS and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Validation and build

```bash
npm run validate
npm run typecheck
npm test
npm run lint
npm run build
```

## Docker

Docker provides the local production deployment required for the Operating Systems lab. From this directory, build and start the application with Docker Compose:

```bash
docker --version
docker compose version
sudo systemctl status docker
docker compose up --build -d
docker compose ps
```

Open http://localhost:3000. View container output and stop the app with:

```bash
docker compose logs -f portfolio-os
docker compose down
```

For a standalone container instead:

```bash
docker build -t arsalan-portfolio .
docker run --rm -p 8080:80 arsalan-portfolio
```

Open http://localhost:8080. The Docker image runs the production build as a non-root user and includes a container health check. Capture genuine terminal and browser screenshots for Docker installation/version, service status, image build, running container, and the locally served portfolio.

## GitHub Pages

The workflow in `.github/workflows/deploy-pages.yml` exports the site to `out/` using `NEXT_PUBLIC_BASE_PATH=/MyPortfolio` and the matching GitHub Pages URL. In GitHub, enable **Settings → Pages → GitHub Actions** before publishing. The repository is currently private and the site has not been deployed; publish it from the Ubuntu terminal and confirm the repository's visibility and Pages settings before submission.

## Content notes

- Contact links use `mailto:` and open the visitor's default email app; no server-side message submission is configured.
- The resume download remains disabled until Arsalan provides a PDF.
- Languages are omitted until Arsalan confirms which ones to publish; no proficiency levels are inferred.
- QBS Co. internship dates, responsibilities, and project assignments are not included because they have not been verified.
- The LeetCode repository is represented as C++ work because that is what its public source currently shows.
- The Personal Portfolio source is private and there is no deployed demo URL yet.

LinkedIn profile details could not be independently accessed without signing in. Additional information should be added to `content/portfolio.json` only when verified.
# MyPortfolio
