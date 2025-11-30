// scripts/debug.js
class ComponentDebugger {
    constructor() {
        this.loadedComponents = new Set();
        this.missingComponents = new Set();
        this.expectedComponents = [
            'header', 'footer', 'chat-widget', 
            'product-card', 'prescription-form', 'search-bar',
            'health-tool-card', 'modal'
        ];
    }

    async testAllComponents() {
        console.group('🔧 COMPONENT LOADING DEBUG');
        console.log('Testing component loading...');
        
        for (const component of this.expectedComponents) {
            await this.testComponent(component);
        }
        
        this.generateReport();
        console.groupEnd();
    }

    async testComponent(componentName) {
        try {
            // Test HTML file exists
            const htmlResponse = await fetch(`components/${componentName}/${componentName}.html`);
            if (!htmlResponse.ok) throw new Error('HTML not found');
            
            // Test CSS file exists
            const cssResponse = await fetch(`components/${componentName}/${componentName}.css`);
            const cssExists = cssResponse.ok;
            
            // Test JS file exists
            const jsResponse = await fetch(`components/${componentName}/${componentName}.js`);
            const jsExists = jsResponse.ok;

            this.loadedComponents.add(componentName);
            
            console.log(`✅ ${componentName}:`, {
                html: '✓',
                css: cssExists ? '✓' : '✗',
                js: jsExists ? '✓' : '✗'
            });

        } catch (error) {
            this.missingComponents.add(componentName);
            console.error(`❌ ${componentName}: FAILED -`, error.message);
        }
    }

    generateReport() {
        console.log('\n📊 LOADING REPORT:');
        console.log(`Loaded: ${this.loadedComponents.size}/${this.expectedComponents.length}`);
        console.log(`Missing: ${this.missingComponents.size}`);
        
        if (this.missingComponents.size > 0) {
            console.log('Missing components:', Array.from(this.missingComponents));
        }
        
        // Show in UI too
        this.showVisualReport();
    }

    showVisualReport() {
        const debugDiv = document.createElement('div');
        debugDiv.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            background: #333;
            color: white;
            padding: 10px;
            border-radius: 5px;
            font-family: monospace;
            font-size: 12px;
            z-index: 9999;
            max-width: 300px;
            max-height: 400px;
            overflow-y: auto;
        `;
        
        debugDiv.innerHTML = `
            <div style="margin-bottom: 10px; font-weight: bold;">Component Loader Debug</div>
            <div>✅ Loaded: ${this.loadedComponents.size}</div>
            <div>❌ Missing: ${this.missingComponents.size}</div>
            ${this.missingComponents.size > 0 ? 
                `<div style="margin-top: 10px; color: #ff6b6b;">Missing:<br>${Array.from(this.missingComponents).join('<br>')}</div>` : 
                '<div style="color: #51cf66;">All components loaded! 🎉</div>'
            }
            <button onclick="this.parentElement.remove()" style="margin-top: 10px; padding: 5px; background: #666; color: white; border: none; border-radius: 3px; cursor: pointer;">Close</button>
        `;
        
        document.body.appendChild(debugDiv);
    }
}

// Initialize debugger
window.componentDebugger = new ComponentDebugger();

// Run tests when page loads
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Starting component diagnostics...');
    
    // Wait a bit for main app to initialize
    setTimeout(async () => {
        await window.componentDebugger.testAllComponents();
    }, 1000);
});