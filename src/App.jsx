import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";
const UNIVERSITY_ALIASES = {
  odtü: "orta doğu teknik üniversitesi",
  itu: "istanbul teknik üniversitesi",
  itü: "istanbul teknik üniversitesi",
  boun: "boğaziçi üniversitesi",
  agu: "abdullah gül üniversitesi",
  gtü: "gebze teknik üniversitesi",
};

function App() {
  const [searchText, setSearchText] = useState("");
  const [databaseSearch, setDatabaseSearch] = useState("");
const [databaseResults, setDatabaseResults] = useState([]);
const [databaseLoading, setDatabaseLoading] = useState(false);
const [databaseFilter, setDatabaseFilter] = useState("");
  const [universities, setUniversities] = useState([]);
  const [selectedUniversity, setSelectedUniversity] = useState("");
  const [databases, setDatabases] = useState([]);
  const [universityMail, setUniversityMail] = useState("");
  const [mailGuideOpen, setMailGuideOpen] = useState(false);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [adminUniversity, setAdminUniversity] = useState("");
  const [adminDatabaseName, setAdminDatabaseName] = useState("");
  const [adminDatabases, setAdminDatabases] = useState([]);
  const [adminDatabaseSearch, setAdminDatabaseSearch] = useState("");
  const [editingDatabase, setEditingDatabase] = useState(null);
const [allMails, setAllMails] = useState([]);
const [mailSearchText, setMailSearchText] = useState("");
const [mailsLoading, setMailsLoading] = useState(false);

  const [universitiesLoading, setUniversitiesLoading] = useState(true);
  const [databasesLoading, setDatabasesLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  async function handleAdminLogin() {
  if (adminPassword !== "1234") {
    alert("Şifre yanlış!");
    return;
  }

  setAdminLoginOpen(false);
  setAdminPanelOpen(true);
}
async function searchDatabases() {
  if (!databaseSearch.trim()) {
    setDatabaseResults([]);
    return;
  }

  setDatabaseLoading(true);

  try {
    const response = await fetch(
      `${API_URL}/api/veritabani-ara?veritabani=${encodeURIComponent(databaseSearch)}`
    );

    const data = await response.json();

    setDatabaseResults(data.sonuclar || []);
  } catch (error) {
    console.error(error);
  } finally {
    setDatabaseLoading(false);
  }
}
  useEffect(() => {
    async function loadUniversities() {
      try {
        const response = await fetch(`${API_URL}/api/universiteler`);

        if (!response.ok) {
          throw new Error("Üniversiteler alınamadı.");
        }

        const data = await response.json();
        setUniversities(data.universiteler || []);
      } catch (error) {
        setErrorMessage(error.message);
      } finally {
        setUniversitiesLoading(false);
      }
    }

    loadUniversities();
  }, []);

  const filteredUniversities = useMemo(() => {
  const normalizedSearch = searchText
    .trim()
    .toLocaleLowerCase("tr-TR");

  if (!normalizedSearch) {
    return universities;
  }

  const aliasSearch =
    UNIVERSITY_ALIASES[normalizedSearch] || normalizedSearch;

  return universities.filter((university) =>
    university
      .toLocaleLowerCase("tr-TR")
      .includes(aliasSearch)
  );
}, [searchText, universities]);
const groupedDatabaseResults = useMemo(() => {
  return databaseResults.reduce((groups, result) => {
    const databaseName = result.veritabani;

    if (!groups[databaseName]) {
      groups[databaseName] = [];
    }

    groups[databaseName].push(result);

    return groups;
  }, {});
}, [databaseResults]);

    
      
      

    
      
    

    
     
        
        
    
  
function downloadDatabasesAsExcel() {
  const excelData = databases.map((database, index) => ({
    "Sıra No": index + 1,
    Üniversite: selectedUniversity,
    "Veritabanı Adı": database,
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Veritabanları");

  const fileName = `${selectedUniversity}_veritabanlari.xlsx`;

  XLSX.writeFile(workbook, fileName);
}

function downloadEmailsAsExcel() {
  const excelData = allMails.map((item, index) => ({
    "Sıra No": index + 1,
    Üniversite: item.universite,
    "Kütüphane E-Posta": item.mail,
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "E-Posta Rehberi");

  XLSX.writeFile(workbook, "kutuphane_e_posta_rehberi.xlsx");
}
async function loginAdmin() {
  const response = await fetch("http://127.0.0.1:8000/api/admin/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      password: adminPassword,
    }),
  });

  const data = await response.json();

  if (data.success) {
    alert("Giriş başarılı!");
    setAdminLoginOpen(false);
    setAdminPanelOpen(true);
  } else {
    alert("Şifre hatalı!");
  }
}
async function addDatabase(yeniVeritabaniAdi) {
  if (!adminUniversity || !yeniVeritabaniAdi.trim()) {
  alert("Lütfen önce üniversite seçin ve veritabanı adını girin.");
  return;
}
  const response = await fetch("http://127.0.0.1:8000/api/admin/add-database", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    universite: adminUniversity,
    veritabani: yeniVeritabaniAdi.trim(),
  }),
});

const data = await response.json();

alert(data.message);
    
  
}
async function deleteDatabase() {
  if (!adminUniversity || !adminDatabaseName.trim()) {
    alert("Lütfen üniversite ve veritabanı seçin.");
    return;
  }

  const confirmed = window.confirm(
    `${adminUniversity} üniversitesinden "${adminDatabaseName}" kaydını silmek istediğinize emin misiniz?`
  );

  if (!confirmed) {
    return;
  }

  const response = await fetch(
    "http://127.0.0.1:8000/api/admin/delete-database",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        universite: adminUniversity,
        veritabani: adminDatabaseName.trim(),
      }),
    }
  );

  const data = await response.json();

  alert(data.message);
}
async function updateDatabase(eskiAd, yeniAd) {
  

  const response = await fetch(
    "http://127.0.0.1:8000/api/admin/update-database",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        universite: adminUniversity,
        eski_veritabani: eskiAd,
yeni_veritabani: yeniAd,
        
      }),
    }
  );

  const data = await response.json();
  alert(data.message);
  setAdminDatabases(
  adminDatabases.map((item) =>
    item === eskiAd ? yeniAd : item
  )
);

  setAdminDatabases(
    adminDatabases.map((db) =>
      db === editingDatabase.eskiAd
        ? editingDatabase.yeniAd
        : db
    )
  );

  setEditingDatabase(null);
}
  async function selectUniversity(university) {
    if (selectedUniversity === university) {
      setSelectedUniversity("");
      setDatabases([]);
      return;
    }

    setSelectedUniversity(university);
    setTimeout(() => {
  document
    .getElementById(`university-${university}`)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}, 100);
    setDatabases([]);
    setUniversityMail("");
    setDatabasesLoading(true);
    setErrorMessage("");

    try {
      const encodedUniversity = encodeURIComponent(university);

      const response = await fetch(
        `${API_URL}/api/universiteler/${encodedUniversity}/veritabanlari`
      );

      if (!response.ok) {
        throw new Error("Üniversitenin veritabanları alınamadı.");
      }

      const data = await response.json();
      setDatabases(data.veritabanlari || []);
      const mailResponse = await fetch(
  `${API_URL}/api/universiteler/${encodedUniversity}/mail`
);

if (mailResponse.ok) {
  const mailData = await mailResponse.json();
  setUniversityMail(mailData.mail || "");
}
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setDatabasesLoading(false);
    }
  }
async function openMailGuide() {
  setMailGuideOpen(true);

  if (allMails.length > 0) {
    return;
  }

  setMailsLoading(true);
  setErrorMessage("");

  try {
    const response = await fetch(`${API_URL}/api/mailler`);

    if (!response.ok) {
      throw new Error("Kütüphane mailleri alınamadı.");
    }

    const data = await response.json();
    setAllMails(data.mailler || []);
  } catch (error) {
    setErrorMessage(error.message);
  } finally {
    setMailsLoading(false);
  }
}
  return (
    <div className="app">
      <header className="hero">
        <div className="container">
          <p className="badge">Kütüphane Bilgi Sistemi</p>

          <h1>Üniversite Veritabanı Sorgulama</h1>

          <p className="subtitle">
            Üniversitelerin abone olduğu elektronik veritabanlarını kolayca
            görüntüleyin.
          </p>

          <div className="searchBox">
  <input
    type="text"
    placeholder="Üniversite adı yazın..."
    value={searchText}
    onChange={(event) => setSearchText(event.target.value)}
  />

  <button type="button">Ara</button>
</div>

<div style={{ marginTop: "18px" }}>
  <input
    type="text"
    placeholder="Veritabanı adı yazın... (Piri, UpToDate, ClinicalKey, Statista...)"
    value={databaseSearch}
    onChange={(event) => setDatabaseSearch(event.target.value)}
    onKeyDown={(event) => {
  if (event.key === "Enter") {
    searchDatabases();
  }
}}
    style={{
      width: "100%",
      padding: "16px",
      borderRadius: "12px",
      border: "1px solid #d0d7e5",
      fontSize: "16px",
    }}
  />
  <button
  type="button"
  onClick={searchDatabases}
  style={{
    marginTop: "12px",
    padding: "14px 24px",
    border: "none",
    borderRadius: "12px",
    background: "#f5b621",
    color: "#10264a",
    fontSize: "16px",
    fontWeight: "700",
    cursor: "pointer",
  }}
>
  Veritabanı Ara
</button>
</div>
{databaseResults.length > 0 && (
  <div style={{ marginTop: "20px" }}>
    <h3>Bu veritabanına sahip üniversiteler</h3>
    <p style={{ marginTop: "6px", color: "#5f6f85" }}>
  {databaseResults.length} sonuç bulundu
</p>
<p style={{ color: "#5f6f85" }}>
  {Object.keys(groupedDatabaseResults).length} farklı veritabanı türü bulundu
</p>

    {databaseResults.map((result, index) => (
  <div
    key={`${result.universite}-${result.veritabani}-${index}`}
    onClick={() => selectUniversity(result.universite)}
    style={{
      padding: "12px",
      marginTop: "8px",
      border: "1px solid #ddd",
      borderRadius: "8px",
      cursor: "pointer",
transition: "0.2s",
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
      }}
    >
      <span style={{ fontSize: "22px" }}>🏛️</span>

      <div>
        <strong>{result.universite}</strong>

        <div
          style={{
            marginTop: "5px",
            color: "#5f6f85",
            fontSize: "14px",
          }}
        >
          📚 Veritabanı: {result.veritabani}
        </div>
      </div>
    </div>
  </div>
))}
  
    
    
      
      
      
      
    
  

      
    
      
    
  

    
    
  

      
        

  </div>
)}
            
              
              
              
              
            

            
          
        </div>
      </header>

      <main className="container mainContent">
        <div className="topBar">
          <div>
            <h2>Üniversiteler</h2>

            {!universitiesLoading && !errorMessage && (
              <p>{filteredUniversities.length} sonuç gösteriliyor</p>
            )}
          </div>

          <button
  className="mailButton"
  type="button"
  onClick={openMailGuide}
>
  Kütüphane E-Posta Rehberi
</button>
<button
  className="mailButton"
  type="button"
  onClick={() => setAdminLoginOpen(true)}
>
  🔐 Yönetici Girişi
</button>
            
          
        </div>

        {universitiesLoading && (
          <div className="emptyState">
            <h3>Üniversiteler yükleniyor</h3>
            <p>Lütfen kısa bir süre bekleyin.</p>
          </div>
        )}

        {errorMessage && (
          <div className="emptyState errorState">
            <h3>Bir hata oluştu</h3>
            <p>{errorMessage}</p>
          </div>
        )}

        {!universitiesLoading && (
          <section className="universityGrid">
            {filteredUniversities.map((university) => {
              const isSelected = selectedUniversity === university;

              return (
                <article
                  className={`universityCard ${
                    isSelected ? "selectedCard" : ""
                  }`}
                  key={university}
                  id={`university-${university}`}
                >
                  <button
                    className="universitySelectButton"
                    type="button"
                    onClick={() => selectUniversity(university)}
                  >
                    <div className="cardHeader">
                      <div className="universityIcon">Ü</div>

                      <div className="universityInfo">
                        <h3>{university}</h3>
                        <p className="cardDescription">
                          {isSelected
                            ? "Veritabanlarını gizlemek için tıklayın."
                            : "Veritabanlarını görüntülemek için tıklayın."}
                        </p>
                      </div>

                      <span className="arrowIcon">
                        {isSelected ? "▲" : "▼"}
                      </span>
                    </div>
                  </button>

                  {isSelected && (
                    <div className="databaseSection">
                      {universityMail && (
  <a
    className="universityMail"
    href={`mailto:${universityMail}`}
  >
    📧 {universityMail}
  </a>
)}
                      {databasesLoading ? (
                        <p className="databaseMessage">
                          Veritabanları yükleniyor...
                        </p>
                      ) : (
                        <>
                          <div className="databaseTitleRow">
  <h4>Abone Olunan Veritabanları</h4>

  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
    <span>{databases.length} kayıt</span>

    <button
      type="button"
      onClick={downloadDatabasesAsExcel}
      style={{
        padding: "6px 12px",
        border: "none",
        borderRadius: "6px",
        background: "#22c55e",
        color: "white",
        cursor: "pointer",
        fontWeight: "600",
      }}
    >
      📥 Excel
    </button>
  </div>
</div>
                            
                            
                          
                          <input
  type="text"
  placeholder="Bu üniversitede veritabanı ara..."
  value={databaseFilter}
  onChange={(e) => setDatabaseFilter(e.target.value)}
  style={{
    width: "100%",
    marginTop: "12px",
    marginBottom: "12px",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    fontSize: "14px",
  }}
/>

                          {databases.length > 0 ? (
                            <div className="databaseList">
                              {databases
  .filter((database) =>
    database.toLowerCase().includes(databaseFilter.toLowerCase())
  )
  .map((database) => (
                                <span key={database}>{database}</span>
                              ))}
                            </div>
                          ) : (
                            <p className="databaseMessage">
                              Bu üniversite için veritabanı bulunamadı.
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}

        {!universitiesLoading &&
          filteredUniversities.length === 0 && (
            <div className="emptyState">
              <h3>Sonuç bulunamadı</h3>
              <p>Farklı bir üniversite adıyla tekrar arama yapın.</p>
            </div>
          )}
{mailGuideOpen && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      zIndex: 9999,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      background: "rgba(15, 30, 55, 0.65)",
    }}
    onClick={() => setMailGuideOpen(false)}
  >
    <div
      style={{
        width: "min(760px, 95vw)",
        maxHeight: "85vh",
        overflowY: "auto",
        padding: "24px",
        borderRadius: "20px",
        background: "#ffffff",
        boxShadow: "0 25px 80px rgba(0, 0, 0, 0.35)",
      }}
      onClick={(event) => event.stopPropagation()}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "20px",
          marginBottom: "20px",
        }}
      >
        <div>
          <h2 style={{ margin: 0 }}>
            Kütüphane E-Posta Rehberi
          </h2>

          <p
            style={{
              margin: "7px 0 0",
              color: "#68758a",
            }}
          >
            Üniversitelerin kütüphane e-posta adreslerini görüntüleyin.
          </p>
        </div>
<button
  type="button"
  onClick={downloadEmailsAsExcel}
  style={{
    padding: "8px 14px",
    border: "none",
    borderRadius: "8px",
    background: "#22c55e",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
    marginRight: "10px",
  }}
>
  📥 Excel İndir
</button>
        <button
          type="button"
          onClick={() => setMailGuideOpen(false)}
          style={{
            width: "42px",
            height: "42px",
            flexShrink: 0,
            border: 0,
            borderRadius: "50%",
            background: "#edf2fa",
            color: "#193c70",
            fontSize: "20px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          ✕
        </button>
      </div>

      <input
        type="text"
        placeholder="Üniversite ara..."
        value={mailSearchText}
        onChange={(event) =>
          setMailSearchText(event.target.value)
        }
        style={{
          width: "100%",
          boxSizing: "border-box",
          marginBottom: "18px",
          padding: "14px 16px",
          border: "1px solid #cbd7e8",
          borderRadius: "12px",
          outline: "none",
          fontSize: "15px",
        }}
      />

      {mailsLoading ? (
        <p>Mailler yükleniyor...</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          {allMails
            .filter((item) =>
              item.universite
                .toLocaleLowerCase("tr-TR")
                .includes(
                  mailSearchText.toLocaleLowerCase("tr-TR")
                )
            )
            .map((item) => (
              <div
                key={item.universite}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "20px",
                  padding: "15px",
                  border: "1px solid #e0e7f1",
                  borderRadius: "12px",
                  background: "#f8faff",
                }}
              >
                <strong
                  style={{
                    color: "#142a4a",
                  }}
                >
                  {item.universite}
                </strong>

                <a
                  href={`mailto:${item.mail}`}
                  style={{
                    color: "#245ca6",
                    textDecoration: "none",
                    overflowWrap: "anywhere",
                  }}
                >
                  📧 {item.mail}
                </a>
              </div>
            ))}
        </div>
      )}
    </div>
  </div>
)}
{adminLoginOpen && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.45)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 9999,
    }}
  >
    <div
      style={{
        background: "#fff",
        padding: "24px",
        borderRadius: "12px",
        width: "380px",
      }}
    >
      <h2>🔐 Yönetici Girişi</h2>

      <input
        type="password"
        placeholder="Şifre"
        value={adminPassword}
onChange={(e) => setAdminPassword(e.target.value)}
        style={{
          width: "100%",
          padding: "10px",
          marginTop: "12px",
          marginBottom: "16px",
        }}
      />
<button
  onClick={loginAdmin}
  style={{
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
    background: "#1f4e79",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  }}
>
  Giriş Yap
</button>
      <button
        onClick={() => setAdminLoginOpen(false)}
      >
        Kapat
      </button>
    </div>
  </div>
)}
{adminPanelOpen && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.45)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 10000,
    }}
  >
    <div
      style={{
        width: "520px",
        background: "#fff",
        padding: "24px",
        borderRadius: "14px",
      }}
    >
      <h2>Yönetim Paneli</h2>

      <select
  value={adminUniversity}
  onChange={async (e) => {
  const university = e.target.value;
  setAdminUniversity(university);

  if (!university) {
    setAdminDatabases([]);
    return;
  }

  const response = await fetch(
    `http://127.0.0.1:8000/api/universiteler/${encodeURIComponent(university)}/veritabanlari`
  );

  const data = await response.json();

  setAdminDatabases(data.veritabanlari || []);
}}
  style={{
    width: "100%",
    padding: "10px",
    marginBottom: "16px",
  }}
>
  <option value="">Üniversite seçin...</option>

  {universities.map((university) => (
    <option key={university} value={university}>
      {university}
    </option>
  ))}
</select>
<input
  type="text"
  placeholder="Veritabanı ara..."
  value={adminDatabaseSearch}
  onChange={(e) => setAdminDatabaseSearch(e.target.value)}
  style={{
    width: "100%",
    padding: "10px",
    marginTop: "10px",
    marginBottom: "10px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    boxSizing: "border-box",
  }}
/>

  
  
  
  
  
    
    
    
    
  

{adminDatabases.length > 0 && (
  <div
    style={{
      maxHeight: "220px",
      overflowY: "auto",
      border: "1px solid #ddd",
      borderRadius: "8px",
      padding: "10px",
      marginBottom: "16px",
    }}
  >
    {adminDatabases
  .filter((db) =>
    db.toLowerCase().includes(adminDatabaseSearch.toLowerCase())
  )
  .map((db) => (
      <div
        key={db}
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "8px",
        }}
      >
        <span>{db}</span>
<button
  onClick={() => {
    const yeniAd = window.prompt(
      `"${db}" için yeni veritabanı adını yazın:`,
      db
    );

    if (yeniAd && yeniAd.trim() && yeniAd.trim() !== db) {
  updateDatabase(db, yeniAd.trim());
    
    
  

  
    
  
}
      
        
    
      
    
  }}
  style={{
    background: "#ffc107",
    border: "none",
    padding: "6px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    marginLeft: "auto",
    marginRight: "8px",
  }}
>
  ✏️
</button>
        <button
          onClick={async () => {
            const confirmed = window.confirm(
  `"${db}" veritabanını silmek istediğinize emin misiniz?`
);

if (!confirmed) {
  return;
}
  const response = await fetch(
    "http://127.0.0.1:8000/api/admin/delete-database",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        universite: adminUniversity,
        veritabani: db,
      }),
    }
  );

  const data = await response.json();
  alert(data.message);

  const updated = adminDatabases.filter((item) => item !== db);
  setAdminDatabases(updated);
}}
            
          
          style={{
            background: "#dc3545",
            color: "#fff",
            border: "none",
            padding: "6px 10px",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          🗑️
        </button>
      </div>
    ))}
  </div>
)}
<button
  onClick={() => {
  if (!adminUniversity) {
    alert("Lütfen önce üniversite seçin.");
    return;
  }

  const yeniVeritabani = window.prompt(
    "Eklenecek veritabanı adını yazın:"
  );

  if (!yeniVeritabani || !yeniVeritabani.trim()) {
    return;
  }

  setAdminDatabaseName(yeniVeritabani.trim());

  setTimeout(() => {
    addDatabase(yeniVeritabani.trim());
  }, 100);
}}
    
    
    
  
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "12px",
    background: "#1e88e5",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  }}
>
  ➕ Veritabanı Ekle
</button>

  
  
    
    
    
    
    
    
    
    
    
  

  

      <button onClick={() => setAdminPanelOpen(false)}>
        Kapat
      </button>
    </div>
  </div>
)}
              
              
            
              

              
                
              
            
          
      
    
  

      </main>
    </div>
  );
}

export default App;