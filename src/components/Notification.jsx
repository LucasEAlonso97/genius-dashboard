import { useEffect,useState } from "react";

export default function Notification( {notification,onClick} ) {
    const count = notification?.length ?? 0;
    const [closing, setClosing] = useState(false);

    useEffect(() => {
        setClosing(false);
    }, [count]);
    
    if (count === 0) return null;

    const handleClick = () => {
        if (closing) return;
        setClosing(true);
        onClick?.();
    };
    
    return (
        <div onClick={()=>handleClick()} className={!closing?"notification-card-active":"notification-card-inactive"}>
            <p>Hay <span>{count}</span> nuevas personas registradas</p>
        </div>
    )
}