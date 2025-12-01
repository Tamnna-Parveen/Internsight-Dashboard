let chartInstance = null;
let currentEndpoint = '';
let allJobsData = [];

// Add CSS styles dynamically
const style = document.createElement('style');
style.textContent = `
  #graphModal {
    display: none;
    position: fixed;
    z-index: 100;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0,0,0,0.7);
  }

  .modal-container {
    background: white;
    border-radius: 12px;
    margin: 5% auto;
    padding: 0;
    width: 85%;
    max-width: 900px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    overflow: hidden;
  }

  .modal-header {
    background: linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%);
    color: white;
    padding: 20px;
    position: relative;
  }

  .modal-title {
    font-weight: 600;
    font-size: 1.5rem;
    margin: 0;
  }

  .close {
    position: absolute;
    right: 20px;
    top: 20px;
    color: white;
    font-size: 28px;
    font-weight: bold;
    cursor: pointer;
  }

  .modal-body {
    padding: 25px;
  }

  .chart-container {
    margin-bottom: 30px;
    position: relative;
    min-height: 300px;
  }

  #chartCanvas {
    width: 100% !important;
    height: auto !important;
  }

  .analysis-section {
    padding-top: 25px;
    border-top: 1px solid #eaecef;
  }

  .analysis-title {
    color: #4361ee;
    font-size: 1.3rem;
    margin-bottom: 15px;
    font-weight: 600;
  }

  .analysis-content {
    line-height: 1.7;
    color: #24292e;
    font-size: 1rem;
  }

  .analysis-content p {
    margin-bottom: 15px;
  }

  #jobTrendsFilter {
    margin: 15px 0;
  }

  #jobTitleSelect {
    padding: 8px 15px;
    border-radius: 6px;
    border: 1px solid #ddd;
    font-family: 'Poppins', sans-serif;
    background-color: white;
    box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    width: 100%;
    max-width: 300px;
  }

  #loaderModal {
    display: flex;
    justify-content: center;
    align-items: center;
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255,255,255,0.9);
    z-index: 10;
  }

  @media (max-width: 768px) {
    .modal-container {
      width: 95%;
      margin: 10% auto;
    }
    
    .modal-body {
      padding: 15px;
    }
    
    .chart-container {
      margin-bottom: 20px;
      min-height: 250px;
    }
  }
`;
document.head.appendChild(style);

// Open modal and load specific graph
// About page toggle functions
function toggleAbout() {
    var aboutPage = document.getElementById('aboutPage');
    // Toggle the visibility of the full-page About section
    if (aboutPage.style.display === 'none' || aboutPage.style.display === '') {
        aboutPage.style.display = 'block';
    } else {
        aboutPage.style.display = 'none';
    }
}

function closeAbout() {
    var aboutPage = document.getElementById('aboutPage');
    aboutPage.style.display = 'none';
}

function openModal(chartType) {
    // Open the modal for chart type
    console.log(chartType);
}
function openModal(endpoint) {
    currentEndpoint = endpoint;
    const modal = document.getElementById('graphModal');
    modal.style.display = 'block';
    
    // Set modal content structure
    modal.innerHTML = `
      <div class="modal-container">
        <div class="modal-header">
          <span class="close" onclick="closeModal()">&times;</span>
          <h2 class="modal-title" id="modalTitle"></h2>
          <div id="jobTrendsFilter" style="display: none;">
            <select id="jobTitleSelect" onchange="filterJobTrends()">
              <option value="">All Jobs</option>
            </select>
          </div>
        </div>
        <div class="modal-body">
          <div class="chart-container">
            <canvas id="chartCanvas"></canvas>
            <div id="loaderModal">Loading...</div>
          </div>
          <div class="analysis-section">
            <p id="chartOverview"></p>
            <h3 class="analysis-title">Detailed Analysis</h3>
            <div id="analysisContent" class="analysis-content"></div>
          </div>
        </div>
      </div>
    `;
    
    // Show/hide job trends filter
    const filter = document.getElementById('jobTrendsFilter');
    filter.style.display = endpoint === 'job-trends' ? 'block' : 'none';
    
    // Show loader
    document.getElementById('loaderModal').style.display = 'flex';
    document.getElementById('chartCanvas').style.display = 'none';
    
    // Set modal title and content based on endpoint
    let title, overview, analysis;
    
    if (endpoint === 'jobs-by-title') {
        title = 'Jobs Distribution by Title';
        overview = 'This visualization shows the distribution of job postings across different job titles in the tech industry.';
        analysis = `<p>This visualization aims to provide a clear picture of the current job market demand for various technology roles. By analyzing the count of job postings by title, we can identify which roles are most in-demand in today's tech landscape.</p>
        <p>From the data presented, we can observe significant variations in demand across different job titles. Positions with higher counts indicate areas where companies are actively hiring, suggesting growing sectors or skill shortages. Conversely, roles with fewer postings may represent either niche specializations or areas with less market activity.</p>
        <p>For job seekers, this information is invaluable in identifying promising career paths with abundant opportunities. Understanding which roles are most sought after can guide educational and professional development decisions, helping individuals focus on acquiring skills that align with market demands.</p>
        <p>Recruiters and HR professionals can use this data to benchmark their hiring strategies against market trends. This insight helps in developing competitive compensation packages and realistic recruitment timelines based on the competitiveness of specific roles.</p>`;
    } 
    else if (endpoint === 'jobs-by-location') {
        title = 'Jobs Distribution by Location';
        overview = 'This chart visualizes how tech job opportunities are distributed across different cities and regions.';
        analysis = `<p>This geographical analysis aims to highlight which regions and cities currently have the highest concentration of tech job opportunities. By examining job distribution by location, we can identify emerging tech hubs and established centers of technology innovation.</p>
        <p>The data reveals interesting patterns in job concentration across different locations. Cities with higher job counts likely represent established technology centers with robust tech ecosystems and multiple employers. Areas with fewer listings might be emerging markets or regions where remote work is becoming more prevalent than traditional office setups.</p>
        <p>For professionals considering relocation, this information provides valuable insight into which areas might offer the most abundant job opportunities. It can help in making informed decisions about where to focus a job search or whether relocation might be beneficial for career growth.</p>
        <p>Urban planners and economic development agencies can use this data to understand the current state of tech employment in their regions and develop strategies to attract or retain tech talent and companies. This visualization also helps identify potential correlations between technology job concentration and other economic or social factors.</p>`;
    }
    else if (endpoint === 'jobs-by-salary') {
        title = 'Salary Comparison by Job Title';
        overview = 'This visualization compares minimum, maximum, and average salary ranges across different tech job titles.';
        analysis = `<p>This salary analysis aims to provide transparency into compensation structures across various tech roles. By comparing minimum, maximum, and average salaries, we can understand not only which positions are most lucrative but also which have the widest salary ranges.</p>
        <p>The visualization reveals significant variations in compensation across different tech roles. Jobs with higher technical specialization or management responsibilities typically show higher salary ranges. The gap between minimum and maximum salaries within a role indicates the potential for growth and the impact of experience and skills on compensation.</p>
        <p>For job seekers and professionals planning career moves, this data is crucial for salary negotiations and career planning. Understanding the typical compensation range for specific roles helps candidates set realistic expectations and identify positions that align with their financial goals.</p>
        <p>Companies can use this information to ensure their compensation packages remain competitive in the current job market. HR departments and hiring managers can benchmark their salary offerings against industry standards to attract and retain top talent. The visualization also helps identify trends in how different specializations are valued in the current tech ecosystem.</p>`;
    }
    else if (endpoint === 'job-trends') {
        title = 'Job Trends Across Top Locations';
        overview = 'This chart shows how different tech roles are distributed across the top hiring locations.';
        analysis = `<p>This visualization examines the relationship between job titles and geographical locations, providing insight into how different tech specializations are distributed across various cities and regions. This analysis helps identify location-specific trends in the tech job market.</p>
        <p>The data highlights interesting patterns in how certain roles concentrate in specific locations. Some cities may show a clear specialization in particular tech areas, while others might have a more diverse distribution of roles. These patterns often reflect the dominant industries or tech ecosystems in each location.</p>
        <p>For professionals considering specialization or relocation, this information provides valuable guidance on which locations might offer the best opportunities for specific career paths. It helps identify cities where particular skills are in high demand, potentially leading to better job prospects and compensation.</p>
        <p>Companies planning expansion or considering where to establish new offices can use this data to identify locations with appropriate talent pools for their specific needs. Economic development agencies can also use this information to develop targeted strategies for attracting specific types of tech companies based on existing workforce strengths.</p>`;
    }
    
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('chartOverview').textContent = overview;
    document.getElementById('analysisContent').innerHTML = analysis;
    
    // Load the graph
    loadGraph(endpoint);
}

// Close modal
function closeModal() {
    document.getElementById('graphModal').style.display = 'none';
    if (chartInstance) {
        chartInstance.destroy();
        chartInstance = null;
    }
}

// Show about modal
function showAbout() {
    document.getElementById('aboutModal').style.display = 'block';
}

// Close about modal
function closeAboutModal() {
    document.getElementById('aboutModal').style.display = 'none';
}

// Close modals when clicking outside
window.onclick = function(event) {
    const graphModal = document.getElementById('graphModal');
    const aboutModal = document.getElementById('aboutModal');
    
    if (event.target === graphModal) {
        closeModal();
    }
    
    if (event.target === aboutModal) {
        closeAboutModal();
    }
}

// Filter job trends based on dropdown selection
function filterJobTrends() {
    const selectedJob = document.getElementById('jobTitleSelect').value;
    if (selectedJob === '') {
        // Show all jobs
        createJobTrendsChart(allJobsData);
    } else {
        // Filter for specific job
        const filteredData = allJobsData.filter(item => item.job === selectedJob);
        createJobTrendsChart(filteredData, selectedJob);
    }
}

// Create job trends chart
function createJobTrendsChart(data, selectedJob = null) {
    const ctx = document.getElementById('chartCanvas').getContext('2d');
    if (chartInstance) chartInstance.destroy();

    const isMobile = window.innerWidth < 768;
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
            padding: {
                top: 20,
                right: 15,
                bottom: 15,
                left: 15
            }
        },
        plugins: {
            legend: {
                position: isMobile ? 'bottom' : 'top',
                labels: {
                    font: {
                        family: "'Poppins', sans-serif",
                        size: isMobile ? 10 : 12,
                        weight: '500'
                    },
                    padding: 12,
                    boxWidth: 16,
                    color: '#333',
                    usePointStyle: true,
                    pointStyle: 'circle'
                }
            },
            tooltip: {
                backgroundColor: 'rgba(67, 97, 238, 0.95)',
                titleFont: {
                    family: "'Poppins', sans-serif",
                    size: 12,
                    weight: '600'
                },
                bodyFont: {
                    family: "'Poppins', sans-serif",
                    size: 11
                },
                padding: 10,
                cornerRadius: 6,
                displayColors: true,
                boxPadding: 4,
                bodySpacing: 5,
                titleSpacing: 5,
                callbacks: {
                    label: function(context) {
                        return `${context.dataset.label}: ${context.raw}`;
                    }
                }
            }
        },
        scales: {
            x: {
                grid: {
                    display: false,
                    drawBorder: false
                },
                ticks: {
                    font: {
                        family: "'Poppins', sans-serif",
                        size: isMobile ? 10 : 11,
                        weight: '500'
                    },
                    color: '#666'
                }
            },
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(200, 200, 200, 0.2)',
                    drawBorder: false
                },
                ticks: {
                    font: {
                        family: "'Poppins', sans-serif",
                        size: isMobile ? 10 : 11,
                        weight: '500'
                    },
                    color: '#666',
                    stepSize: 50,
                    callback: function(value) {
                        return value;
                    },
                    padding: 8
                }
            }
        },
        elements: {
            bar: {
                borderRadius: 6,
                borderSkipped: 'bottom'
            }
        },
        animation: {
            duration: 1000,
            easing: 'easeOutQuart'
        },
        barThickness: isMobile ? 12 : 18
    };

    if (selectedJob) {
        // Single job view - show locations for this job
        const locations = [...new Set(data.map(d => d.location))];
        const locationCounts = {};
        
        // Count jobs per location for the selected job
        data.forEach(item => {
            if (!locationCounts[item.location]) {
                locationCounts[item.location] = 0;
            }
            locationCounts[item.location] += (item.count || 1);
        });
        
        const counts = locations.map(loc => locationCounts[loc] || 0);
        
        chartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: locations,
                datasets: [{
                    label: selectedJob,
                    data: counts,
                    backgroundColor: 'rgba(67, 97, 238, 0.8)',
                    borderColor: 'rgba(67, 97, 238, 1)',
                    borderWidth: 1.5,
                    borderRadius: 6,
                    hoverBackgroundColor: 'rgba(67, 97, 238, 1)'
                }]
            },
            options: chartOptions
        });
    } else {
        // All jobs view - grouped by location
        const locations = [...new Set(data.map(d => d.location))];
        const jobs = [...new Set(data.map(d => d.job))];
        
        const colorPalette = generateColorPalette(jobs.length);
        const datasets = jobs.map((job, index) => {
            const jobData = data.filter(d => d.job === job);
            const locationCounts = {};
            
            // Count jobs per location for each job
            jobData.forEach(item => {
                if (!locationCounts[item.location]) {
                    locationCounts[item.location] = 0;
                }
                locationCounts[item.location] += (item.count || 1);
            });
            
            return {
                label: job,
                data: locations.map(loc => locationCounts[loc] || 0),
                backgroundColor: colorPalette[index],
                borderColor: colorPalette[index].replace('0.7', '1'),
                borderWidth: 1.5,
                borderRadius: 6,
                hoverBackgroundColor: colorPalette[index].replace('0.8', '1')
            };
        });
        
        chartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: locations,
                datasets: datasets
            },
            options: chartOptions
        });
    }
}

function loadGraph(endpoint) {
    fetch(`http://127.0.0.1:5000/${endpoint}`)
        .then(res => res.json())
        .then(data => {
            document.getElementById('loaderModal').style.display = 'none';
            document.getElementById('chartCanvas').style.display = 'block';
            
            const ctx = document.getElementById('chartCanvas').getContext('2d');
            if (chartInstance) chartInstance.destroy();

            const isMobile = window.innerWidth < 768;
            const chartOptions = {
                responsive: true,
                maintainAspectRatio: false,
                layout: {
                    padding: {
                        top: 20,
                        right: 15,
                        bottom: 15,
                        left: 15
                    }
                },
                plugins: {
                    legend: {
                        position: isMobile ? 'bottom' : 'top',
                        labels: {
                            font: {
                                family: "'Poppins', sans-serif",
                                size: isMobile ? 10 : 12,
                                weight: '500'
                            },
                            padding: 12,
                            boxWidth: 16,
                            color: '#333',
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(67, 97, 238, 0.95)',
                        titleFont: {
                            family: "'Poppins', sans-serif",
                            size: 12,
                            weight: '600'
                        },
                        bodyFont: {
                            family: "'Poppins', sans-serif",
                            size: 11
                        },
                        padding: 10,
                        cornerRadius: 6,
                        displayColors: true,
                        boxPadding: 4,
                        bodySpacing: 5,
                        titleSpacing: 5,
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.raw}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false,
                            drawBorder: false
                        },
                        ticks: {
                            font: {
                                family: "'Poppins', sans-serif",
                                size: isMobile ? 10 : 11,
                                weight: '500'
                            },
                            color: '#666'
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(200, 200, 200, 0.2)',
                            drawBorder: false
                        },
                        ticks: {
                            font: {
                                family: "'Poppins', sans-serif",
                                size: isMobile ? 10 : 11,
                                weight: '500'
                            },
                            color: '#666',
                            stepSize: 50,
                            callback: function(value) {
                                return value;
                            },
                            padding: 8
                        }
                    }
                },
                elements: {
                    bar: {
                        borderRadius: 6,
                        borderSkipped: 'bottom'
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeOutQuart'
                },
                barThickness: isMobile ? 12 : 18
            };

            if (endpoint === 'jobs-by-title') {
                const labels = data.map(item => item.label);
                const values = data.map(item => item.count);
                
                const colorPalette = generateColorPalette(values.length);
                
                chartInstance = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: labels,
                        datasets: [{
                            label: 'Number of Jobs',
                            data: values,
                            backgroundColor: colorPalette,
                            borderColor: colorPalette.map(color => color.replace('0.7', '1')),
                            borderWidth: 1.5,
                            borderRadius: 6,
                            hoverBorderWidth: 1.5,
                            hoverBackgroundColor: colorPalette.map(color => color.replace('0.7', '0.9'))
                        }]
                    },
                    options: chartOptions
                });
            } else if (endpoint === 'jobs-by-location') {
                const labels = data.map(item => item.label);
                const values = data.map(item => item.count);
                
                const colorPalette = generateColorPalette(values.length);
                
                chartInstance = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: labels,
                        datasets: [{
                            label: 'Number of Jobs',
                            data: values,
                            backgroundColor: colorPalette,
                            borderColor: colorPalette.map(color => color.replace('0.7', '1')),
                            borderWidth: 1.5,
                            borderRadius: 6,
                            hoverBorderWidth: 1.5,
                            hoverBackgroundColor: colorPalette.map(color => color.replace('0.7', '0.9'))
                        }]
                    },
                    options: chartOptions
                });
            } else if (endpoint === 'jobs-by-salary') {
                const allLabels = data.map(d => d.title);
                const max = data.map(d => d.max_salary);
                const min = data.map(d => d.min_salary);
                const avg = data.map(d => d.avg_salary);

                chartInstance = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: allLabels,
                        datasets: [
                            { 
                                label: "Max Salary",
                                data: max,
                                backgroundColor: 'rgba(76, 201, 240, 0.8)',
                                borderColor: 'rgba(76, 201, 240, 1)',
                                borderWidth: 1.5,
                                borderRadius: 6,
                                hoverBackgroundColor: 'rgba(76, 201, 240, 1)'
                            },
                            { 
                                label: "Min Salary",
                                data: min,
                                backgroundColor: 'rgba(247, 37, 133, 0.8)',
                                borderColor: 'rgba(247, 37, 133, 1)',
                                borderWidth: 1.5,
                                borderRadius: 6,
                                hoverBackgroundColor: 'rgba(247, 37, 133, 1)'
                            },
                            { 
                                label: "Avg Salary",
                                data: avg,
                                backgroundColor: 'rgba(67, 97, 238, 0.8)',
                                borderColor: 'rgba(67, 97, 238, 1)',
                                borderWidth: 1.5,
                                borderRadius: 6,
                                hoverBackgroundColor: 'rgba(67, 97, 238, 1)'
                            }
                        ]
                    },
                    options: chartOptions
                });
            } else if (endpoint === 'job-trends') {
                allJobsData = data;
                
                // Populate dropdown
                const jobSelect = document.getElementById('jobTitleSelect');
                const uniqueJobs = [...new Set(data.map(d => d.job))];
                
                // Clear existing options except the first one
                while (jobSelect.options.length > 1) {
                    jobSelect.remove(1);
                }
                
                // Add new options
                uniqueJobs.forEach(job => {
                    const option = document.createElement('option');
                    option.value = job;
                    option.textContent = job;
                    jobSelect.appendChild(option);
                });
                
                // Create initial chart (all jobs)
                createJobTrendsChart(data);
            }
        })
        .catch(error => {
            document.getElementById('loaderModal').style.display = 'none';
            console.error('Error fetching data:', error);
            alert('Failed to load data. Please check if the server is running.');
        });
}

// Generate a nice color palette for charts
function generateColorPalette(count) {
    const professionalColors = [
        'rgba(67, 97, 238, 0.8)',    // Primary Blue
        'rgba(247, 37, 133, 0.8)',   // Pink
        'rgba(76, 201, 240, 0.8)',   // Light Blue
        'rgba(58, 12, 163, 0.8)',    // Dark Purple
        'rgba(114, 9, 183, 0.8)',    // Purple
        'rgba(255, 159, 64, 0.8)',   // Orange
        'rgba(54, 162, 235, 0.8)',   // Azure
        'rgba(153, 102, 255, 0.8)',  // Light Purple
        'rgba(75, 192, 192, 0.8)',   // Teal
        'rgba(255, 99, 132, 0.8)'    // Red
    ];
    
    return Array.from({length: count}, (_, i) => professionalColors[i % professionalColors.length]);
}



document.addEventListener('DOMContentLoaded', function() {
    // Initialize if needed
});