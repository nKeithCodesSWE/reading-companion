export function Dashboard() {
  return `
    <div class="dashboard-container">
          <!-- Top part of dashboard -->
          <div class="top-dashboard">
            <div class="left-top-dashboard">
              <!-- Date (Note: will be made dynamic later/update based on real time)-->
              <h3>WEDNESDAY, JULY 12</h3>
              <!-- Greeting (Note: will be made dynamic later/update based on real time)-->
              <h2>Good Evening</h2>
              <!-- Welcome message -->
              <p>
                A quiet place for the books you're reading and the thoughts they
                leave behind.
              </p>
            </div>

            <div class="right-top-dashboard">
              <!-- Statuses -->
              <div class="status-container">
                <!-- Reading Status (note: will be made dynamic/static for now)-->
                <div class="reading-status">
                  <p class="status-number">1</p>
                  <p class="status-name">READING</p>
                </div>
                <!-- Finished Books Status (note: will be made dynamic/static for now)-->
                <div class="finished-books-status">
                  <p class="status-number">2</p>
                  <p class="status-name">FINISHED</p>
                </div>
                <!-- Reflections Made Status (note: will be made dynamic/static for now)-->
                <div class="reflection-status">
                  <p class="status-number">25</p>
                  <p class="status-name">REFLECTIONS</p>
                </div>
              </div>
            </div>
          </div>

          <div class="center-dashboard-area">
            <div class="continue-reading-card">
              <div class="book-image">
                <img
                  src="src/assets/placeholder-book-cover.jpg"
                  alt="Project Hail Mary cover"
                />
              </div>

              <div class="book-details">
                <p class="eyebrow">CONTINUE READING</p>
                <h2>Project Hail Mary</h2>
                <p class="meta">by <span>Andy Weir</span> • Science Fiction</p>

                <div class="progress-row">
                  <span>
                    Page <strong class="current-page">68</strong> of
                    <strong class="last-page">256</strong>
                  </span>
                  <span class="percent-label">26%</span>
                </div>

                <progress id="reading-progress" class="reading-progress" value="68" max="256"></progress>

                <div class="actions">
                  <button class="continue-btn">
                    Continue
                    <span class="button-icon">
                      <img src="src/assets/arrow-right.png" alt="arrow-right image" />
                    </span>
                  </button>
                  <button class="reflection-btn">
                    <img src="src/assets/notebook-pen.png" alt="notebook pen image" />
                    Reflect on it
                  </button>
                </div>
              </div>
            </div>

            <div class="divider"></div>

          <!-- All Links will be given classes or id for dynamic js rendering and navigation -->
          <!-- Dashboard Shelf Area -->
          <div class="dashboard-shelf">
            <div class="heading-area-shelf">
              <div class="heading-text">
                <p>YOUR SHELF</p>
                <h2>On the go</h2>
              </div>
              
              <div class="shelf-link">
                <li>
                  <a href="#">Full Library <img src="src/assets/arrow-right.png"> </a>
                </li>
              </div>
            </div>
            
            <div class="shelf-container">
              <!-- Book items will be dynamically added here, as cards, with info -->
              <div class="book-card">
                <img
                  src="src/assets/placeholder-book-cover.jpg"
                  alt="book cover"
                  width="100"
                  height="150">
                <h2>The Midnight Library</h2>
                <p class="author">Matt haig</p>
                <p class="shelf-book-status"> <!--A tiny indicator dot (green, grey,etc)--> Want to Read</p>
               </div>
          </div>

          <div class="divider"></div>

          <!-- Dashboard Reflections Area -->
           <div class="dashboard-reflections">
            <div class="heading-area-reflections">
              <div class="reflections-heading-text">
                <p>JOURNAL</p>
                <h2>Recent reflections</h2>
              </div>
              <li><a href="#" > <img src="src/assets/search.png"> Find a book</a></li>
            </div>

            <div class="reflections-container">
              <!-- reflections will be dynamically added here -->
              <div class="reflections-date">JUL 1</div>
                <div class="reflection-snippet-1">
                  <h1 class="reflection-title">Kindness as science</h1>
                  <p class="reflection-content">Grace as a working hypothesis. The books keeps insisting that curiosity is a kind of care; and I keep believing it.</p>
                  <div class="book-info">
                    from <span class="book-title-reflec">Project Hail Mary</span><span>•</span> <span class="reflection-time">10m ago</span>
                  </div>
                </div>
               <!-- more snippets will be added here dynamically as user adds reflections -->
            </div>
            <div class="reflection-dividers hidden"></div>
          </div>
        </div>
    `;
}
