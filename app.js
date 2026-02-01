const axios = require('axios');
require('dotenv').config();
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const API_KEY = process.env.WEATHERAPI_KEY || "7f97e74ef23b418c97a155211230503";

if (!API_KEY) {
    console.error(' Error: WeatherAPI key not found in .env file');
    console.log(' Add WEATHERAPI_KEY=your_key_here in .env file');
    process.exit(1);
}

console.log(' Country Weather Information Program');

async function getCountryCoordinates(countryName) {
    try {
        console.log(` Searching for ${countryName}...`);
        
        const response = await axios.get(
            `https://api.weatherapi.com/v1/search.jsoؤn?key=${API_KEY}&q=${encodeURIComponent(countryName)}`
        );
        
        if (!response.data || response.data.length === 0) {
            throw new Error('Country not found');
        }
        
        const location = response.data[0];
        return {
            name: location.name || location.country || 'Unknown',
            country: location.country || 'Unknown',
            lat: location.lat,
            lon: location.lon,
            region: location.region || 'Unknown'
        };
        
    } catch (error) {
        if (error.response) {
            if (error.response.status === 401 || error.response.status === 403) {
                throw new Error('Invalid WeatherAPI key. Check your key in .env file');
            }
            throw new Error(`Server error: ${error.response.status}`);
        }
        throw error;
    }
}

async function getWeatherData(lat, lon) {
    try {
        console.log(' Fetching weather data...');
        
        const response = await axios.get(
            `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${lat},${lon}`
        );
        
        return {
            temperature: response.data.current.temp_c,
            feels_like: response.data.current.feelslike_c,
            humidity: response.data.current.humidity,
            description: response.data.current.condition.text,
            wind_speed: response.data.current.wind_kph,
            wind_dir: response.data.current.wind_dir,
            pressure: response.data.current.pressure_mb,
            location: response.data.location.name,
            country: response.data.location.country
        };
        
    } catch (error) {
        if (error.response) {
            if (error.response.data && error.response.data.error) {
                throw new Error(`WeatherAPI error: ${error.response.data.error.message}`);
            }
            throw new Error(`Weather data error: ${error.response.status}`);
        } else if (error.request) {
            throw new Error('Network connection error');
        } else {
            throw error;
        }
    }
}

async function main() {
    rl.question(' Enter country name: ', async (countryName) => {
        if (!countryName.trim()) {
            console.log(' Please enter a country name');
            rl.close();
            return;
        }
        
        try {
            const coords = await getCountryCoordinates(countryName);
            
            console.log('\n Country Found:');
            console.log(`Location: ${coords.name}`);
            console.log(`Country: ${coords.country}`);
            console.log(`Region: ${coords.region}`);
            console.log(`Latitude: ${coords.lat}`);
            console.log(`Longitude: ${coords.lon}`);
            
            const weather = await getWeatherData(coords.lat, coords.lon);
            
            console.log('\n  Weather Data:');
            console.log('══════════════════');
            console.log(`Location: ${weather.location}, ${weather.country}`);
            console.log(`Temperature: ${weather.temperature}°C`);
            console.log(`Feels like: ${weather.feels_like}°C`);
            console.log(`Condition: ${weather.description}`);
            console.log(`Humidity: ${weather.humidity}%`);
            console.log(`Wind: ${weather.wind_speed} kph ${weather.wind_dir}`);
            console.log(`Pressure: ${weather.pressure} mb`);
            
            console.log('\n Operation completed successfully!');
            
        } catch (error) {
            console.error(`\n Error: ${error.message}`);
            
            if (error.message.includes('WeatherAPI') || error.message.includes('API')) {
                console.log('\n Suggested solutions:');
                console.log('1. Get API key from https://www.weatherapi.com');
                console.log('2. Add the key to .env file:');
                console.log('   WEATHERAPI_KEY=your_actual_key_here');
                console.log('3. Or use the test key if available');
            }
            
        } finally {
            rl.close();
        }
    });
}

rl.on('close', () => {
    process.exit(0);
});

main();