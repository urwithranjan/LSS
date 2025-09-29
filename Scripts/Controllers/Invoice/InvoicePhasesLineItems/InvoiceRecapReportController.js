lssMvcApp.controllerProvider.register("InvoiceRecapReportCtrl", ['$scope', '$timeout', '$filter', 'commonLssService', function ($scope, $timeout, $filter, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Invoice Recap Report");

    $scope.MailTo = "";
    $scope.MailCC = "";
    $scope.MailBCC = "";
    $scope.PhaseCode = localStorageService.get("invPhaseCode");
    var profileData = localStorageService.get("userProfileData");
    var InvoiceId;
    var newWindow = null;
    $scope.DisplayPrevRecapRptInTab = 'N';
    $scope.PhaseCode = localStorageService.get("invPhaseCode");
    if (typeof (localStorageService.get("invoiceResult")) == 'undefined' || localStorageService.get("invoiceResult") == null) {
        InvoiceId = localStorageService.get("selectedinvoices");
    }
    else {
        InvoiceId = localStorageService.get("invoiceResult");
        if (typeof (localStorageService.get("DoNotRemoveInvoiceResult")) === 'undefined' || localStorageService.get("DoNotRemoveInvoiceResult") == null) {
            localStorageService.remove("invoiceResult");
        } else {
            localStorageService.remove("DoNotRemoveInvoiceResult");
        }
    }

//    if ($scope.PhaseCode == 'IRE')
 //   {
        //$.ajax({
        //    url: getsystemparentcoAPI,
        //    data: {
        //        envId: localStorageService.get("userProfileData").EnvId
        //    },
        //    dataType: "json",
        //    async: false,
        //    success: function (result) {
        //        $scope.DisplayPrevRecapRptInTab = result[0].DisplayPrevRecapRptInTab;
        //    }
        //});
        var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
        $scope.DisplayPrevRecapRptInTab = systemParentCoOptions[0].DisplayPrevRecapRptInTab;

        //if ($scope.DisplayPrevRecapRptInTab == 'Y')
        //{
        //    newWindow = window.open("", "_blank");
        //    if (newWindow != null) {
        //        var title = document.createElement('title');
        //        title.appendChild(document.createTextNode('Preview Invoice: Invoice No: ' + InvoiceId + ''));
        //        newWindow.document.head.appendChild(title);
        //    }
        //}
        
   // }

    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.emailObject = {
        Labels: {
            SendButton: $scope.Labels.lblSend,
            PrintButton: "Print",
            To: $scope.Labels.lblRRTo,
            CC: $scope.Labels.lblRRCc,
            BCC: $scope.Labels.lblRRBcc,
            Subject: $scope.Labels.lblRRSubTitle,
            TextEntryArea: $scope.Labels.lblRRTextEntry,
        },
        Flags: {
            ShowPrintButton: true,
            IsReceiptsExists: false,
            MailSend: true,
            DirAddrs: false
        },
        MailTo: profileData.UserEmail,
        MailCC: "",
        MailBCC: "",
        Subject: "",
        MailNotes: "",
    }
    var sReturn;
    var AttachReceipts;

    $scope.currentDate = $filter('date')(new Date(), 'MM/dd/yyyy');

    // var url = window.location.hash;
    //var Ids = url.substring(url.lastIndexOf('/') + 1);
    //InvoiceId = Ids.split(",")[3];


    $scope.reportSource = new kendo.data.DataSource({
        //type: "json",
        transport: {
            read: function (options) {
                if ($scope.PhaseCode == 'IRE') {
                    $.ajax({
                        url: PreliminaryInvoiceReconLetterRCOAPI,
                        dataType: 'json',
                        data: {
                            envId: profileData.EnvId,
                            invoiceId: InvoiceId,
                            FromName: profileData.FirstName + ' ' + profileData.LastName,
                            Phone: "",
                            sCalledBy: "Preliminary",
                            Notes: "",
                            EmailPath: invoiceReportEmailUrl
                        },
                        success: function (result) {
                            $scope.BindReportdata(result);
                        },
                        error: function (result) {
                        }
                    });
                }
                else {
                    $.ajax({
                        url: PreviewInvReportHTMLAPI,
                        dataType: 'json',
                        data: {
                            envId: profileData.EnvId,
                            invoiceId: InvoiceId,
                            FromName: profileData.FirstName + ' ' + profileData.LastName,
                            Phone: "",
                            sCalledBy: "Preliminary",
                            Notes: "",
                            EmailPath: invoiceReportEmailUrl,
                            PhaseCd: $scope.PhaseCode
                        },
                        success: function (result) {
                            $scope.BindReportdata(result);
                        },
                        error: function (result) {
                        }
                    });
                }
            },
        },
        schema: {
            model: {
                id: "",
                fields: {
                    Header: { type: "string" },
                    Summary: { type: "string" }
                }
            }
        },
        autoSync: true,
    });

    $scope.BindReportdata = function (result) {
        $scope.ReportData = result;
        if (angular.isDefined($scope.ReportData) && $scope.ReportData != '') {
            var returnArray = $scope.ReportData.split("|");
            AssignReportContent(returnArray);
        } else {
            bootbox.alert({
                message: $scope.Labels.NoFRsMessage,
                title: "Information"
            });
        }
        $('#divTab').css('width', '90%');
        $scope.EmailContent = document.getElementById("ReportBody").innerHTML;
        
        //if ($scope.PhaseCode == 'IRE')
        //    loadPdfReportfromPDFByte($scope.dataPDF, '#pdfContainer');

        //else {
        //    loadPdfReport($('#ReportBody')[0].innerHTML, '#pdfContainer');
        //    DownloadReport($('#ReportBody')[0].innerHTML);
        //}
    }


    //$('#ReportBody').hide();
    kendo.ui.progress($(document.body), true);
    $scope.reportSource.read();
    function AssignReportContent(returnArray) {
        kendo.ui.progress($(document.body), false);
        if (returnArray[0] != "OK")
            aLetterError = returnArray;
        else {
            if (returnArray.length > 1) {
                $("#ReportBody").html(returnArray[1]);
                if ($scope.DisplayPrevRecapRptInTab == "Y") {
                    $scope.print(true);
                }
            }
        }
    }

    

    $scope.sendEmail = function () {
        if ($scope.emailObject.Flags.MailSend == true) {
            $scope.emailObject.Flags.MailSend = false;
                var body = $scope.EmailContent;
                body = body.trim().replace(/>\s+</g, '><');
                $timeout(function () {
                    var dataJSON = {
                        envId: profileData.EnvId,
                        invoiceId: InvoiceId,
                        mailTo: $scope.emailObject.MailTo,
                        mailFrom: profileData.UserEmail,
                        mailCC: $scope.emailObject.MailCC,
                        mailBCC: $scope.emailObject.MailBCC,
                        mailSubject: $scope.emailObject.Subject,
                        mailNotes: $scope.emailObject.MailNotes,
                        mailBodyMsg: body,
                        mailFromUser: profileData.FirstName + " " + profileData.LastName
                    };

                    $.ajax({
                        type: 'POST',
                        url: SendPreliminaryReportAPI,
                        data: JSON.stringify(dataJSON),
                        contentType: 'application/json; charset=utf-8',
                        dataType: 'json',
                        async: false,
                        success: function (result) {
                        $scope.emailObject.Flags.MailSend = true;
                            //bootbox.alert({
                            //    message: "Email sent successfully.",
                            //    title: "Information"
                            //});
                            showLssNotification('', 'Email sent successfully', 'success');
                            $(".vwpanel").find(".vwpanel-close").trigger("click");
                        },
                        error: function (result) {
                            showLssNotification('', result.responseJSON.ExceptionMessage, 'Error');
                            $scope.emailObject.Flags.MailSend = true;
                        }
                    });
                });
            }
          
    }

    $scope.print = function (NoPrintDialog) {
        var printContents = document.getElementById('pdfContainer').innerHTML;
        var title = '';
        if ($scope.PhaseCode == 'IRE') 
            title = 'Preview Invoice Recon Report, Invoice No: ' + $scope.invoiceIds;
        else
            title = 'Preview Invoice Recap Report, Invoice No: ' + $scope.invoiceIds;

        var printWindow = window.open('InvoiceReportBody', '_blank');
        printWindow.document.open();
        printWindow.document.write('<html><head><title>' + title + '</title></head><body>');
        printWindow.document.write('<style>@media print {.no-print { display: none !important;}}</style><div><button onclick="window.print();" class="no-print">Print</button></div>' + printContents + '</body></html>');
        document.getElementById('pdfContainer').innerHTML = printContents;

        if (NoPrintDialog == undefined) {
            printWindow.print();
            printWindow.document.close();
        }
    }


    //function DownloadReport(ReportContentHTML) {
    //    //var htmlString = JSON.stringify({ htmlString: ReportContentHTML.replace('left:40px;WIDTH:98%;', 'left:40px;WIDTH:90%;') });
    //    ReportContentHTML = ReportContentHTML.replace('left:40px;WIDTH:98%;', 'left:40px;WIDTH:90%;');
    //    var key = CryptoJS.enc.Utf8.parse(reportKeys);
    //    var iv = CryptoJS.enc.Utf8.parse(reportKeys);

    //    var htmlString = JSON.stringify({
    //        htmlString: CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(ReportContentHTML), key,
    //            {
    //                keySize: 128 / 8,
    //                iv: iv,
    //                mode: CryptoJS.mode.CBC,
    //                padding: CryptoJS.pad.Pkcs7
    //            }).toString()
    //    });
    //    $.ajax({
    //        type: 'POST',
    //        url: getConvertHtmlToPdfAPI,
    //        data: htmlString,
    //        contentType: 'application/json; charset=utf-8',
    //        dataType: 'json',
    //        async: false,
    //        success: function (data, textStatus, xhr) {
    //            $scope.dataPDF = data;
    //            var octetStreamMime = 'application/octet-stream';
    //            var success = false;
    //            var filename = 'PreviewInvoiceReport.pdf' //info[0] || 'download.bin';
    //            var contentType = 'application/pdf'; // info[1] || octetStreamMime;
    //            try {
    //                console.log(filename);
    //                // Try using msSaveBlob if supported
    //                console.log("Trying saveBlob method ...");
    //                var blob = b64toBlob(data.PdfReport, "application/pdf", 512);
    //                if (navigator.msSaveBlob)
    //                    navigator.msSaveBlob(blob, filename);
    //                else {
    //                    // Try using other saveBlob implementations, if available
    //                    var saveBlob = navigator.webkitSaveBlob || navigator.mozSaveBlob || navigator.saveBlob;
    //                    if (saveBlob === undefined) throw "Not supported";
    //                    saveBlob(blob, filename);
    //                }
    //                console.log("saveBlob succeeded");
    //                success = true;
    //            } catch (ex) {
    //                console.log("saveBlob method failed with the following exception:");
    //                console.log(ex);
    //            }

    //            if (!success) {
    //                // Get the blob url creator
    //                var urlCreator = window.URL || window.webkitURL || window.mozURL || window.msURL;
    //                if (urlCreator) {
    //                    // Try to use a download link
    //                    var link = document.createElement('a');
    //                    if ('download' in link) {
    //                        try {
    //                            console.log("Trying download link method with simulated click ...");
    //                            var header;
    //                            if (newWindow != null) {
    //                                header = document.createElement('header');
    //                                header.appendChild(document.createTextNode('Loading Preview Invoice Report... Invoice No: ' + InvoiceId + ''));
    //                                newWindow.document.body.appendChild(header);
    //                            }
    //                            var iframe = document.createElement('iframe');
    //                            var file = b64toBlob(data.PdfReport, "application/pdf", 512);
    //                            var fileUrl = URL.createObjectURL(file);
    //                            iframe.src = fileUrl;
    //                            iframe.width = '100%';
    //                            iframe.height = '100%';
    //                            iframe.style.border = 'none';
    //                            if (newWindow != null) {
    //                                newWindow.document.body.appendChild(iframe);
    //                                newWindow.document.body.removeChild(header);
    //                                newWindow.document.body.style.margin = 0;
    //                            }
    //                            success = true;
    //                        } catch (ex) {
    //                            console.log("Download link method with simulated click failed with the following exception:");
    //                            console.log(ex);
    //                        }
    //                    }

    //                    if (!success) {
    //                        try {
    //                            //console.log("Trying download link method with window.location ...");
    //                            //var blob = b64toBlob(data.PdfReport, "application/pdf", 512);
    //                            var iframe = document.createElement('iframe');
    //                            var file = b64toBlob(data.PdfReport, "application/pdf", 512);
    //                            var fileUrl = URL.createObjectURL(file);
    //                            iframe.src = fileUrl;
    //                            iframe.width = '100%';
    //                            iframe.height = '100%';
    //                            iframe.style.border = 'none';
    //                            if (newWindow != null) {
    //                                newWindow.document.body.appendChild(iframe);
    //                                newWindow.document.body.removeChild($scope.header);
    //                                newWindow.document.body.style.margin = 0;
    //                            }
    //                            console.log("Download link method with window.location succeeded");
    //                            success = true;
    //                        } catch (ex) {
    //                            console.log("Download link method with window.location failed with the following exception:");
    //                            console.log(ex);
    //                        }
    //                    }

    //                }
    //            }
    //            if (!success) {
    //                console.log("No methods worked for saving the arraybuffer, using last resort window.open");
    //                window.open(httpPath, '_blank', '');
    //            }
    //        },
    //        error: function (data, textStatus, xhr) {
    //            kendo.ui.progress($(document.body), false);
    //        }
    //    });
    //}

    //LSS-5646 - Set report content height based on window height.
    function resizeFixed() {
        var windowHeight = $(window).height();
        var reportHeaderHeight = $("#divmailinfo").outerHeight();
        $("#PdfParentContainer").height(windowHeight - 107 - 120);
    }

    $("body").addClass("body-noscroll");

    $(".vwpanel").find(".vwpanel-close").on("click", function () {
        $("body").removeClass("body-noscroll");
        $(window).off('resize');
    });

    //LSS-6168 - Remove body-noscroll class from body, when location change starts
    $scope.$on('$locationChangeStart', function (event, next, current) {
        $("body").removeClass("body-noscroll");
        $(window).off('resize');
    });

    resizeFixed();
    $(window).resize(resizeFixed);

}]);