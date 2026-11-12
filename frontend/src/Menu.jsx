import './css/Menu.css';

const Menu = () => {
    //tämän sijaan tulee tiedot db:stä
    const sushiItems = Array.from({ length: 15 }, (_, index) => ({
        id: index + 1,
        name: 'Sushi name',
        imagePlaceholder: 'Kuva'
    }));

    return (
        <div className="menu-container">
            <div className="menu-wrapper">
                <h1 className="menu-title">Menu</h1>
                
                <div className="menu-grid">
                    {sushiItems.map((item) => (
                        <div key={item.id} className="menu-card">
                            <div className="menu-image-placeholder">
                                <span>{item.imagePlaceholder}</span>
                            </div>
                            <p className="menu-item-name">{item.name}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Menu;
