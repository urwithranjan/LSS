lssMvcApp.controllerProvider.register("MatterDataSummaryReportCtrl", ['$scope', '$timeout', 'commonLssService', function ($scope, $timeout, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Matter Data");
    commonLssService.updateFieldSettingsWithMatterInfo("", "");
    //Local storage Variable
    var profileData = localStorageService.get("userProfileData");
    var tMatterIds = '';
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.LabelsMatter = commonLssService.getCurrentLabels();

    $scope.emailObject = {
        Labels: {
            SendButton: $scope.Labels.Email,
            PrintButton: "",
            To: $scope.Labels.To,
            CC: $scope.Labels.CC,
            BCC: $scope.Labels.lblTrkSumRptBcc,
            Subject: $scope.Labels.Subject,
            TextEntryArea: $scope.Labels.EmailTextEntryArea,
            IncludeReceipts: ""
        },
        Flags: {
            ShowPrintButton: true,
            ShowCloseButton: false,
            IsReceiptsExists: false,
            MailSend: true,
            DirAddrs: false
        },
        MailTo: "",
        MailCC: "",
        MailBCC: "",
        Subject: "",
        MailNotes: ""
    }

    //$scope.MailTo = profileData.UserEmail;
    //$scope.MailCC = "";
    //$scope.MailBCC = "";

    $scope.lineCount = 1;

    //TODO take this from parent page
    $scope.component = "ANA";

    $scope.showMailPanel = false;
    $scope.showFeesSummary = false;
   
    $scope.invoiceId = localStorageService.get("selectedinvoices");
    $scope.matterId = localStorageService.get("SelectedMatterId");

    tMatterIds = localStorageService.get("InvoiceMatterIds");
    var uniqueMatterIds = [];
    $.each(tMatterIds, function (i, el) {
        if ($.inArray(el, uniqueMatterIds) === -1) uniqueMatterIds.push(el);
    });
    $scope.emailObject.Subject = $scope.LabelsMatter.EmailSubject + " " + uniqueMatterIds.join();

    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    $scope.DisplayPrevRecapRptInTab = systemParentCoOptions[0].DisplayPrevRecapRptInTab;

    //if ($scope.DisplayPrevRecapRptInTab == 'Y') {
    //    newWindow = window.open("", "_blank");
    //    if (newWindow != null) {
    //        var title = document.createElement('title');
    //        title.appendChild(document.createTextNode('Matter Data Summary Report, Invoice No: ' + $scope.invoiceId + ''));
    //        newWindow.document.head.appendChild(title);
    //    }
    //}

    $scope.ReportSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: {
                url: getMatterDataSummaryReportDataAPI,
                dataType: 'json',
                data: {
                    envId: profileData.EnvId,
                    invoiceId: $scope.invoiceId,
                }
            }
        },
        autoSync: true,
        requestEnd: function (e) {
            $scope.ReportData = e.response;

            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
            //loadPdfReport($('#RptParent')[0].innerHTML, '#pdfContainer');
            //commonLssService.DownloadReport($('#RptParent')[0].innerHTML);
            kendo.ui.progress($(document.body), false);
            if ($scope.DisplayPrevRecapRptInTab == "Y") {
                $scope.print(true);
            }
        }
    });
    //$('#RptParent').hide();
    kendo.ui.progress($(document.body), true);
    $scope.ReportSource.read();

    $scope.showMail = function () {
        $scope.showMailPanel = true;
        SetFocus('mailTo', 1000, 1);
    }

    $scope.sendEmail = function () {

        if (true) {
            var body = document.getElementById("RptParent").innerHTML;
            body = body.trim().replace(/>\s+</g, '><');

            $timeout(function () {
                var dataJSON = {
                    envId: profileData.EnvId,
                    invoiceId: $scope.invoiceId.split(",")[0],
                    mailTo: $scope.emailObject.MailTo,
                    mailFrom: profileData.UserEmail,
                    mailCC: $scope.emailObject.MailCC,
                    mailBCC: $scope.emailObject.MailBCC,
                    mailSubject: $scope.emailObject.Subject,
                    mailNotes: $scope.emailObject.MailNotes,
                    mailBodyMsg: body,
                    mailFromUser: profileData.FisrtName + " " + profileData.LastName
                };

                $.ajax({
                    type: 'POST',
                    url: SendPreliminaryReportAPI,
                    data: JSON.stringify(dataJSON),
                    contentType: 'application/json; charset=utf-8',
                    dataType: 'json',
                    async: false,
                    success: function (result) {
                        //Will close dialog box
                        $scope.txt = GetScreenLocalizationLabels("CommonRptMessage");
                        showLssNotification('', 'Email sent successfully', 'success');
                        $(".vwpanel").find(".vwpanel-close").trigger("click");
                    },
                    error: function (result) {
                        showLssNotification('', result.responseJSON.ExceptionMessage, 'Error');
                    }
                });
            });
        }
    }

    $scope.cancelEmail = function () {
        $scope.showMailPanel = false;
    }


    $scope.getLineCount = function () {
        $scope.showMailPanel = true;
    }

    $scope.print = function (NoPrintDialog) {
        var printContents = document.getElementById('RptParent').innerHTML;
        var printWindow = window.open('MatterDataSummaryReport', '_blank');
        printWindow.document.open();
        printWindow.document.write('<html><head><title>Matter Data Summary Report, Invoice No: ' +$scope.invoiceId + '</title></head><body>');
        printWindow.document.write('<style>@media print {.no-print { display: none !important;}}</style><div><button onclick="window.print();" class="no-print">Print</button></div>' + printContents + '</body></html>');
        document.getElementById('RptParent').innerHTML = printContents;

        if (NoPrintDialog == undefined) {
            printWindow.print();
            printWindow.document.close();
        }
    }

    //LSS-5646 - Set report content height based on window height.
    function resizeFixed() {
        var windowHeight = $(window).height();
        //var reportHeaderHeight = $("#divemailsinfo").outerHeight();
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