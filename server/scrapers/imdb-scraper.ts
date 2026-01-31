import puppeteer from 'puppeteer';
import { storage } from '../storage';

interface CelebrityData {
  name: string;
  category: string;
  imageUrl: string;
  imdbUrl: string;
  profession: string;
}

export class IMDbScraper {
  private browser: puppeteer.Browser | null = null;

  async init() {
    this.browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async scrapeCelebrityLists(): Promise<CelebrityData[]> {
    if (!this.browser) await this.init();
    
    const page = await this.browser!.newPage();
    const celebrities: CelebrityData[] = [];

    try {
      // Popular actors
      await page.goto('https://www.imdb.com/list/ls052283250/', { waitUntil: 'networkidle0' });
      const actors = await this.scrapeCelebritiesFromPage(page, 'actors');
      celebrities.push(...actors);

      // Popular musicians/singers
      await page.goto('https://www.imdb.com/list/ls000001490/', { waitUntil: 'networkidle0' });
      const musicians = await this.scrapeCelebritiesFromPage(page, 'musicians');
      celebrities.push(...musicians);

      // Athletes turned actors
      await page.goto('https://www.imdb.com/list/ls026198632/', { waitUntil: 'networkidle0' });
      const athletes = await this.scrapeCelebritiesFromPage(page, 'athletes');
      celebrities.push(...athletes);

    } catch (error) {
      console.error('Scraping error:', error);
    } finally {
      await page.close();
    }

    return celebrities;
  }

  private async scrapeCelebritiesFromPage(page: puppeteer.Page, category: string): Promise<CelebrityData[]> {
    return await page.evaluate((cat) => {
      const celebrities: CelebrityData[] = [];
      const items = document.querySelectorAll('.lister-item');
      
      items.forEach((item, index) => {
        if (index >= 30) return; // Limit to 30 per category
        
        const nameElement = item.querySelector('.lister-item-header a');
        const imageElement = item.querySelector('.lister-item-image img');
        const professionElement = item.querySelector('.text-muted');
        
        if (nameElement && imageElement) {
          const name = nameElement.textContent?.trim() || '';
          const imdbUrl = 'https://www.imdb.com' + nameElement.getAttribute('href');
          let imageUrl = imageElement.getAttribute('src') || '';
          
          // Convert to higher resolution image
          imageUrl = imageUrl.replace(/\._V1_.*\.jpg/, '._V1_UX300_CR0,0,300,300_AL_.jpg');
          
          const profession = professionElement?.textContent?.trim() || '';
          
          if (name && imageUrl) {
            celebrities.push({
              name,
              category: cat,
              imageUrl,
              imdbUrl,
              profession
            });
          }
        }
      });
      
      return celebrities;
    }, category);
  }

  async populateDatabase() {
    console.log('Starting IMDb celebrity data scraping...');
    
    try {
      const celebrities = await this.scrapeCelebrityLists();
      
      // Add manually curated celebrities for specific requests
      const manualCelebrities: CelebrityData[] = [
        {
          name: "Jean-Claude Van Damme",
          category: "actors",
          imageUrl: "https://m.media-amazon.com/images/M/MV5BMjEyMjMxNTY0OF5BMl5BanBnXkFtZTcwNzc0NTY4Mw@@._V1_UX300_CR0,0,300,300_AL_.jpg",
          imdbUrl: "https://www.imdb.com/name/nm0000241/",
          profession: "Actor, Martial Artist"
        },
        {
          name: "Sydney Sweeney",
          category: "actors",
          imageUrl: "https://m.media-amazon.com/images/M/MV5BYjg2Y2JkNDYtOGI1OS00YzljLWIzZWMtMGU3ZDcwNTYyMDYzXkEyXkFqcGdeQXVyMTM1ODAyOTI@._V1_UX300_CR0,0,300,300_AL_.jpg",
          imdbUrl: "https://www.imdb.com/name/nm3756850/",
          profession: "Actress"
        },
        {
          name: "Bolo Yeung",
          category: "actors",
          imageUrl: "https://m.media-amazon.com/images/M/MV5BMTYyMDQ2NjU3NF5BMl5BanBnXkFtZTcwMDI1OTMyMw@@._V1_UX300_CR0,0,300,300_AL_.jpg",
          imdbUrl: "https://www.imdb.com/name/nm0001885/",
          profession: "Actor, Martial Artist"
        },
        {
          name: "Michael Jackson",
          category: "musicians",
          imageUrl: "https://m.media-amazon.com/images/M/MV5BNzM3YjY1MGEtMWE3NC00ZTAyLWIyM2MtYjE4MDI1NzE4ZmVlXkEyXkFqcGdeQXVyMTA0MTM5NjI2._V1_UX300_CR0,0,300,300_AL_.jpg",
          imdbUrl: "https://www.imdb.com/name/nm0001391/",
          profession: "Musician, Singer, Dancer"
        }
      ];

      celebrities.push(...manualCelebrities);

      // Insert into database
      for (const celeb of celebrities) {
        try {
          await storage.createCelebrity({
            name: celeb.name,
            category: celeb.category,
            imageUrl: celeb.imageUrl,
            isActive: true
          });
          console.log(`Added celebrity: ${celeb.name}`);
        } catch (error) {
          console.log(`Celebrity ${celeb.name} already exists or error occurred`);
        }
      }

      console.log(`Successfully populated database with ${celebrities.length} celebrities`);
      
    } catch (error) {
      console.error('Error populating database:', error);
    } finally {
      await this.close();
    }
  }
}

export const imdbScraper = new IMDbScraper();