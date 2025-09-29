lssMvcApp.controllerProvider.register("CaseAssmtReportCtrl", ['$scope', '$sce', '$timeout', '$http', 'commonLssService', '$route', '$templateCache', function ($scope, $sce, $timeout, $http, commonLssService, $route, $templateCache) {
    updateTokens();

    commonLssService.setTitle("Case Assessment");
    $scope.hideLoading = false;
    var latestDocId = 0;
    var tabSeqNo;
    var tabDetailId;
    var docVersionNo;
    var submittedStatus;
    var reviewedStatus;
    var latestDocInfo;
    var excludeUploadICARInd = "";
    var inDocManInd = 'N';
    var Uploadstatus = ''
    var fileName = "";
    var tabTitle = "";
    var MatterStatus = localStorageService.get("_matterstatus");
    $scope.flagInvalidRec = false;
    $scope.isICARsaved = false;
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.o = {};
    $scope.o.faultText
    $scope.o.DefendantsText
    $scope.o.PrevailingText
    $scope.o.RecMin
    $scope.o.RecMax
    $scope.o.EstMax1
    $scope.o.EstMin1
    $scope.o.txt1
    $scope.o.VenueText
    $scope.o.CounselText
    $scope.o.TjudgeText
    $scope.o.otherText
    $scope.o.OcounsilText
    $scope.o.OdesctText
    $scope.o.AvgTxt

    var lawfirmOfficeEmailId = "";
   
    $.ajax({
        url: getOfficeEmail,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
            officeId: localStorageService.get("userProfileData").OfficeId
        },
        dataType: "json",
        async: false,
        success: function (result) {
            if (result.length > 0) {
                lawfirmOfficeEmailId = result;
            }
            else {

            }
        }
    });
    //

    $("#authordate").kendoDatePicker({
        value: new Date()
    });

    $scope.flagEditorsRefreshed = false;
    //console.log(localStorageService.get("ICARequired"));
    if (localStorageService.get("MatterType") === 'Ebilling') {
        $scope.PageRequired = false;
    }
    else if (localStorageService.get("MatterType") === 'ManagedMatter') {
        if (localStorageService.get("ICARequired") == "true")
            $scope.PageRequired = true;
        else
            $scope.PageRequired = false;
    }
    
    $("#files").kendoUpload({
        multiple: false,       
        async: {
            saveUrl: upLoadDocument,
            autoUpload: false,
            withCredentials: false
        },
        upload: onUpload,
        select: onSelect,
        success: onSuccess,
        cancel: onCancel,
        remove: onRemove,
        complete: onComplete
    });

    function onComplete(e) {
        e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').show();
        $('.k-upload-status-total').html(($('.k-upload-status-total').html()).replace('Done', ' '))    
    }
    $("#tabstrip").kendoTooltip({
        filter: (".k-warning"),
        content: "File format not supported, Document not uploaded"
    });
    $("#tabstrip").kendoTooltip({
        filter: (".k-i-tick"),
        content: "File successfully uploaded"
    });

    function onRemove(e) {
        Uploadstatus = '';
        if ($("li.k-file").length !== 0) {

            e.preventDefault();
            bootbox.dialog({
                closeButton: false,
                message: "Multi file upload is not supported, Do you want to replace the existing file?",
                title: "Info",
                buttons: {
                    Yes: {
                        label: "OK"
                       , callback: function () {
                           $('.k-upload-status').html(($('.k-upload-status-total').html()))[0].innerHTML = "";
                           $('.k-upload-status').html(($('.k-upload-status-total').html()))[1].innerHTML = "";
                           var node = $(".k-upload-files.k-reset").find("li")[0];
                           node.parentNode.removeChild(node);
                           // $(".k-upload-files.k-reset").find("li")[0].remove();
                       }
                    }
                    ,
                    NO: {
                        label: "Cancel",
                        callback: function () {
                            //  $(".k-upload-files.k-reset").find("li")[1].remove();
                            var node = $(".k-upload-files.k-reset").find("li")[1];
                            node.parentNode.removeChild(node);
                            var fName = e.files[0].name;
                            fileName = fName.replace(/[^\w\s\.\-\+\,\'\(\)\$]/gi, '');
                            $("#Filename").val(fileName);
                        }
                    }
                }

            });
        }
    }


    function onSuccess(e) {
        Uploadstatus = 'Y';
        //if (e.response != "") {
        //    bootbox.alert({ message: e.response, title: "Data Exchange alert" })
        //}

        //bootbox.dialog({
        //    message: "File Uploaded Succesfully. Please click on Save Changes button to save the documents in System." + e.response,
        //    title: "",
        //    buttons: {
        //        Yes: {
        //            label: "OK"
        //        , callback: function () {
        //        }
        //        }
        //    }
        //});
        showLssNotification('', "File is Uploaded and Saved Succesfully in System." + e.response, 'success');
    }

    function onCancel(e) {
        showLssNotification('', "Document is canceled and not uploaded", 'warning');
        //bootbox.dialog({ message: "Document is canceled and not uploaded", title: "" })
        //$(".k-upload-files.k-reset").find("li").remove();
    }

    function onSelect(e) {
        
        var message = "";
        var isValid = true;
        if ((FileFilter.indexOf(e.files[0].extension.toLowerCase())) == -1) {
            message = message + "\u2022" + " " + e.files[0].name + " " + '- Invalid File Extension<br />'
            setTimeout(function () {
                //bootbox.alert({
                //    message: message, title: "Warning", className: "Upload"
                //});

                showLssNotification('', message, 'warning');
            }, 500);

            e.preventDefault();
            isValid = false;

        }
        else if ((e.files[0].size > FileMaxSize) == 1) {
            message = message + "\u2022" + " " + e.files[0].name + " file size exceeds the maximum limit. Maximum file size upload is " + FileMaxSize / (1024 * 1024) + ' MB.<br />'
            setTimeout(function () {
                //bootbox.alert({
                //    message: message, title: "Warning", className: "Upload"
                //});
                showLssNotification("", message, 'warning');
            }, 500);

            e.preventDefault();
            isValid = false;
        }
        if (isValid) {
            var fName = e.files[0].name;
            fileName = fName.replace(/[^\w\s\.\-\+\,\'\(\)\$]/gi, '');
            $("#Filename").val(fileName);
            e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').show();                             
            
            if ($("li.k-file").length == 0) {
                var clearButton = $(".k-clear-selected", this.wrapper);
                clearButton.outerHTML = "<button type='button' class='k-button k-clear-selected'>Clear</button>";
                var uploadButton = $(".k-upload-selected", this.wrapper);
                uploadButton.outerHTML = "<button type='button' class='k-button k-upload-selected'>Save Document</button>";
                this.wrapper.append(clearButton.outerHTML);
                this.wrapper.append(uploadButton.outerHTML);
            }

        }
    }

    function onUpload(e) {
        
        var xhr = e.XMLHttpRequest;
        if (xhr) {
            xhr.addEventListener("readystatechange", function (e) {
                if (xhr.readyState == 1 /* OPENED */) {
                    CheckJWTExpirationAndIssueNewToken(); //LSS-7559
                    var userProfileData = localStorageService.get("userProfileData");
                    if (userProfileData !== undefined && userProfileData !== null)
                        xhr.setRequestHeader('Authorization', "Bearer " + userProfileData.Token);
                }
            });
        }

        var iEnvId = localStorageService.get("userProfileData").EnvId;
        var UserId = localStorageService.get("userProfileData").EmployeeId;
        var matterId = localStorageService.get("_matterId");
        var documentName = $("#documentName").val();
        var author = $("#author").val();
        var description = $("#description").val();
        var authordat = $("#authordate").val();
        var keywords = $("#keywords").val();
        var latestDocInfo = GetReportLatestDocInfo('LP');
        if (latestDocInfo !== "") {
            var docDetail = latestDocInfo.split(',');
            latestDocId = parseInt(docDetail[0]);
        }
        Name = e.files[0].name;
        Name = Name.replace(/[^\w\s\.\-\+\,\'\(\)\$]/gi, '');
        Type = e.files[0].rawFile.type;
        Size = e.files[0].size;
        var len = e.files[0].extension.length;
        Extension = (e.files[0].extension.toLowerCase()).substring(1, len);
        e.sender.options.async.saveUrl = "" + upLoadDocument + "?envId=" + iEnvId + "&matterId=" + matterId + "&docId=" + latestDocId + "&docName=" + documentName.replace("'", "\'").replace(/#/g, "%23") + "&fileName=" + Name.replace("'", "\'").replace("&#39;", "\'").replace(/#/g, "%23") + "&authorName=" + author + "&fileDesc=" + description + "&fileKeywords=" + keywords + "&userId=" + UserId + "&contentType=" + Type + "&contentLength=" + Size + "&docTypeID=1&fileExt=" + Extension + "";
        fileName = Name;             
    }

    $scope.SaveDocument = function (tab) {
        localStorageService.add('saveflag', 'Y');
        var documentName = $("#documentName").val();
        var author = $("#author").val();
        var description = $("#description").val();
        var datepicker = $("#authordate").data("kendoDatePicker");
        var value = datepicker.value();
        var authordate = kendo.toString(value, "MM/dd/yyyy");
        var keywords = $("#keywords").val();
        var latestDocInfo = GetReportLatestDocInfo('LP');
        if (latestDocInfo !== "") {
            var docDetail = latestDocInfo.split(',');
            latestDocId = parseInt(docDetail[0]);
            docVersionNo = parseInt(docDetail[1]);

        }
        var upload = $("#files").data("kendoUpload");
        var len = upload.wrapper.find(".k-file").length;

        if (len === 0) {
            showLssNotification('', "No documents selected to upload", 'warning');
            //bootbox.alert({ message: "No documents selected to upload", title: "Warning" });
            return;
        }
        if (Uploadstatus != 'Y') {
            showLssNotification('', "File is not uploaded yet, please upload the file before saving", 'warning');
            //bootbox.alert({ message: "File is not uploaded yet, please upload the file before saving", title: "Warning" });
            return;

        }
        var validator = $(".docuploadform").kendoValidator().data("kendoValidator");
        if (validator.validate()) {
            $.ajax({
                url: UpdateICARDocumentDetails,
                async: false,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    docName: documentName,
                    versionNum: docVersionNo,
                    authorName: author,
                    authoredDt: authordate,
                    Description: description,
                    fileKeywords: keywords,
                    docid: latestDocId,
                    userId: localStorageService.get("userProfileData").EmployeeId
                },
                dataType: "json",
                success: function (e) {
                    var tabstrip = $("#tabstrip").data("kendoTabStrip");
                    if (e != "" && e != null) {
                        bootbox.alert({ message: e, title: "Data Exchange alert" })
                    }
                    
                    var items = tabstrip.items();
                    if (tab != 'DOCTAB')
                        showLssNotification('', "The document has been saved successfully and placed a copy in document management", 'success');
                    else {
                        $scope.isICARsaved = true;
                        $scope.changeMainview = true;
                    }
                    //bootbox.alert({ message: "The document has been saved successfully and placed a copy in document management", title: "Confirmation" });
                    $("#Filename").val(fileName);
                    //if (tab == 'DOCTAB') {
                    //    $scope.SubmitDoc(tab);
                    //    //console.log('$scope.SubmitDoc();');
                    //}
                }
            });
        }
    }
    
    
    $("#btnSave").hide();
    $("#btnSaveDocument").hide();
    $("#btnSaveNSubmitDocument").hide();
    $("#btnOpenDocument").hide();
    var selectedTab = $scope.Labels.TabName1;
    $scope.DocumentName = $scope.Labels.Title;
    $scope.Description = $scope.Labels.Title;
    $scope.Keywords = $scope.Labels.Title;

    $scope.Author = localStorageService.get("userProfileData").UserEmail;

    if ($scope.Author === "")
    {
        $scope.Author = lawfirmOfficeEmailId;
    }

    //The following API call is moved from MIP
    $scope.hideLoading = true;
    
        $.ajax({
        url: getdivisionAPI,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
            matterId: localStorageService.get("_matterId")
        },
        async: true,
        success:function(result)
        {
            _matDivId = result.toString().replace(/['"]+/g, '');
           
        

            localStorageService.add("_matDivisionId", _matDivId);
            $.ajax({
                url: getSystemProcessingOptionsData,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    divId: localStorageService.get("_matDivisionId")
                },
                dataType: "json",
                async: true,
                success: function (result)
                {
                    
                    if (result != null && result.length > 0) {
                        excludeUploadICARInd = result[0].ExcludeUploadICARInd;
                    }
                    GetMatterReportInfo('LP', latestDocId);
                    latestDocInfo = GetReportLatestDocInfo('LP');



                    if (latestDocInfo !== "") {
                        var docDetail = latestDocInfo.split(',');
                        latestDocId = parseInt(docDetail[0]);
                        docVersionNo = parseInt(docDetail[1]);
                        submittedStatus = docDetail[2];
                        reviewedStatus = docDetail[3];


                        docIndFromDocHistory()
                    }

                    $.ajax({
                        url: getdocmandetails,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            docID: latestDocId
                        },
                        dataType: "json",
                        async: true,
                        success: function (result) {
                            $scope.Filename = result.FileName;
                            $("#authordate").val(kendo.toString(kendo.parseDate(result.AuthoredDate), 'MM/dd/yyyy'));
                        }
                    });

                    if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
                        if ((submittedStatus === "UR" || submittedStatus === "UC") && reviewedStatus === "C") {
                            $("#btnStatus").text($scope.Labels.Consult);
                        }
                        else if (submittedStatus === "RV" && reviewedStatus === "A") {
                            $("#btnStatus").text($scope.Labels.Reviewed);
                        }
                        else {
                            if (submittedStatus === "UC" && reviewedStatus === "P") 
                                $("#btnStatus").text($scope.Labels.Pending);
                            else
                                $("#btnStatus").text($scope.Labels.LFPending);
                        }
                        $("#btnStatus").attr("disabled", true);
                        $('#btnStatus').css('opacity', '.5');
                    }
                    else {
                        if ((submittedStatus === "UR" || submittedStatus === "UC") && reviewedStatus === "C") {
                            $("#btnStatus").text($scope.Labels.Consult);
                            if (submittedStatus === "UC") {
                                $("#btnStatus").attr("disabled", true);
                                $('#btnStatus').css('opacity', '.5');
                            }
                            else { $("#btnStatus").attr("disabled", false); $('#btnStatus').css('opacity', '1'); }
                        }
                        else if (submittedStatus === "RV" && reviewedStatus === "A") {
                            $("#btnStatus").text($scope.Labels.Agree);
                            $("#btnStatus").attr("disabled", true);
                            $('#btnStatus').css('opacity', '.5');
                        }
                        else if (submittedStatus === "UC" && reviewedStatus === "P") {
                            $("#btnStatus").text($scope.Labels.Pending);
                            $("#btnStatus").attr("disabled", true);
                            $('#btnStatus').css('opacity', '.5');
                        }
                        else {
                            $("#btnStatus").text($scope.Labels.DPending);
                            $("#btnStatus").attr("disabled", false);
                            $('#btnStatus').css('opacity', '1');
                        }
                    }

                    if (submittedStatus === "UC")
                    { $("#status").text($scope.Labels.BeginPrepared); }
                    else {
                        if (submittedStatus === "UR") { $("#status").text($scope.Labels.UnderReview); }
                        else { $("#status").text($scope.Labels.Reviewed); }
                    }

                    if (localStorageService.get("iCARRptView") !== null) {

                        var tabInfo = localStorageService.get("iCARRptView");
                        if (localStorageService.get("userProfileData").CompanyTypeCode === 'D' && submittedStatus === "UC") {
                            $scope.mainviewinfo = "";
                            $("#btnSubmit").hide();
                            $("#btnNewVersion").hide();
                            $("#btnPrint").hide();
                            $("#btnSave").hide();
                            $("#btnSaveDocument").hide();
                            $("#btnSaveNSubmitDocument").hide();
                            $("#btnOpenDocument").hide();
                        }
                        else if (localStorageService.get("userProfileData").CompanyTypeCode === 'D' && submittedStatus === "UR") {

                            if (MatterStatus != "Closed") {
                                $("#btnSubmit").show();
                            }
                                $("#btnPrint").show();
                                $("#btnNewVersion").hide();
                            
                            if (inDocManInd === 'Y') {
                                $("#btnOpenDocument").show();
                                $scope.mainviewinfo = $sce.trustAsHtml("<p align='center'> <b>This document has been uploaded to Document Management. </br> Please Click on the Open Document button to view </b></p>");
                            }
                            else
                                $scope.mainviewinfo = $sce.trustAsHtml(tabInfo.MainView.Data.replace(/[^(\x20-\x7F)]*/g, ''));
                        }
                        else if (localStorageService.get("userProfileData").CompanyTypeCode === 'D' && submittedStatus === "RV") {
                            $("#btnSubmit").hide();
                            $("#btnPrint").show();
                            $("#btnNewVersion").hide();
                            if (inDocManInd === 'Y') {
                                $("#btnOpenDocument").show();
                                $scope.mainviewinfo = $sce.trustAsHtml("<p align='center'><b>This document has been uploaded to Document Management. </br> Please Click on the Open Document button to view </b> </p>");
                            }
                            else
                                $scope.mainviewinfo = $sce.trustAsHtml(tabInfo.MainView.Data.replace(/[^(\x20-\x7F)]*/g, ''));
                        }
                        else {
                            //if ((inDocManInd != 'Y') || (reviewedStatus === "C" && submittedStatus === "UC")) {
                            if (inDocManInd != 'Y') {
                                $scope.mainviewinfo = $sce.trustAsHtml(tabInfo.MainView.Data.replace(/[^(\x20-\x7F)]*/g, ''));
                            }
                            else {
                                $scope.mainviewinfo = $sce.trustAsHtml("<p align='center'><b>This document has been uploaded to Document Management. </br> Please Click on the Open Document button to view </b> </p>");
                            }
                            $scope.tabs = [];
                            var headerClass = '';
                            for (var i = 0; i < tabInfo.EditorView.TabDetails.length; i++) {
                                if (i == 0) {
                                    headerClass = 'k-state-active'; // make the first tab auto selected
                                    tabSeqNo = tabInfo.EditorView.TabDetails[i].SeqNo;
                                    tabDetailId = tabInfo.EditorView.TabDetails[i].Content.DetailId;
                                    tabTitle = tabInfo.EditorView.TabDetails[i].Description;
                                }
                                if (tabInfo.EditorView.TabDetails[i].Content != null) {
                                    $scope.tabs.push({ 'id': tabInfo.EditorView.TabDetails[i].SeqNo, 'title': tabInfo.EditorView.TabDetails[i].Label, 'headerClass': headerClass, 'value': tabInfo.EditorView.TabDetails[i].Content.Data, 'detailId': tabInfo.EditorView.TabDetails[i].Content.DetailId });
                                    headerClass = '';
                                }
                            }
                        }
                    }

                    if (submittedStatus === "UC") {
                        $("#btnNewVersion").attr("disabled", true);
                        $('#btnNewVersion').css('opacity', '.5');
                        $timeout(function () {
                            var tabstrip = $("#tabstrip").data("kendoTabStrip");
                            var items = tabstrip.items();

                            if (localStorageService.get("userProfileData").CompanyTypeCode === 'D') {
                                tabstrip.disable(items['1']);
                                tabstrip.disable(items['2']);
                            }

                            if (excludeUploadICARInd != "" && excludeUploadICARInd == "Y") {
                                tabstrip.disable(items['2']);
                            }
                        }, 2000);
                    }
                    else {

                        if (localStorageService.get("userProfileData").CompanyTypeCode === 'L') {
                            if (submittedStatus === "UR") { $("#btnNewVersion").attr("disabled", true); $('#btnNewVersion').css('opacity', '.5'); }
                            else { $("#btnNewVersion").attr("disabled", false); $('#btnNewVersion').css('opacity', '1'); }

                            $("#btnSubmit").attr("disabled", true);
                            $('#btnSubmit').css('opacity', '.5');
                        }
                        $timeout(function () {
                            var tabstrip = $("#tabstrip").data("kendoTabStrip");
                            var items = tabstrip.items();
                            tabstrip.disable(items['1']);
                            tabstrip.disable(items['2']);
                        }, 2000);
                    }

                    $scope.GetSpecialFactorKey = function (options) {
                        $.ajax({
                            url: GetEvaluationFactorAPI,
                            data: {

                                intEnvId: localStorageService.get("userProfileData").EnvId,
                                intEmployeeID: localStorageService.get("userProfileData").EmployeeId,
                                intDocID: latestDocId,

                            },
                            dataType: "json",
                            async: false,
                            success: function (result) {
                                for (var i = 0; i < result.length; i++) {
                                    if (result[i].FACTOR_CD == 'VE') {
                                        $scope.o.VenueText = result[i].FACTOR_VALUE
                                        $scope.o.evalfactorId1 = result[i].EVAL_FACTOR_ID
                                    }
                                    if (result[i].FACTOR_CD == 'TJ') {
                                        $scope.o.TjudgeText = result[i].FACTOR_VALUE
                                        $scope.o.evalfactorId2 = result[i].EVAL_FACTOR_ID
                                    }
                                    if (result[i].FACTOR_CD == 'OC') {
                                        $scope.o.OcounsilText = result[i].FACTOR_VALUE
                                        $scope.o.evalfactorId3 = result[i].EVAL_FACTOR_ID
                                    }
                                    if (result[i].FACTOR_CD == 'CC') {
                                        $scope.o.CounselText = result[i].FACTOR_VALUE
                                        $scope.o.evalfactorId4 = result[i].EVAL_FACTOR_ID
                                    }
                                    if (result[i].FACTOR_CD == 'OP') {
                                        $scope.o.otherText = result[i].FACTOR_VALUE
                                        $scope.o.evalfactorId5 = result[i].EVAL_FACTOR_ID
                                    }
                                    if (result[i].FACTOR_CD == 'OT') {
                                        $scope.o.OdesctText = result[i].FACTOR_VALUE;
                                        $scope.o.evalfactorId6 = result[i].EVAL_FACTOR_ID
                                    }
                                }

                            },
                            error: function (result) {

                                options.error(result);
                            }


                        });
                    }();


                    $scope.GetOutcome = function () {
                        $.ajax({
                            url: GetEvaluationFactorsAPI,
                            data: {

                                intEnvId: localStorageService.get("userProfileData").EnvId,
                                intEmployeeID: localStorageService.get("userProfileData").EmployeeId,
                                intDocID: latestDocId,

                            },
                            dataType: "json",
                            async: false,
                            success: function (result) {

                                $scope.o.EstMax1 = result[0].ESTIMATED_VERDICT_MAX,
                                $scope.o.EstMin1 = result[0].ESTIMATED_VERDICT_MIN,
                                $scope.o.DefendantsText = result[0].FAULT_ALLOC_OTHER,
                                $scope.o.faultText = result[0].FAULT_ALLOC_PLAINTIFF,
                                $scope.o.PrevailingText = result[0].ODDS_OF_PREVAILING;
                                $scope.eval = result[0].EVAL_ID;
                                $scope.EvalAvg = result[0].EVAL_FACTOR_AVG;
                                $scope.OtherfactorDesc = result[0].OTHER_FACTOR_DESC;

                            },
                            error: function (result) {
                                options.error(result);
                            }


                        });
                    }();

                    $scope.ClaimantDataSource = {
                        transport: {
                            read: function (options) {
                                $.ajax({
                                    url: getRecommendedDispositionsAPI,
                                    data: {
                                        iEnvId: localStorageService.get("userProfileData").EnvId,
                                        iDocId: latestDocId,
                                        iEmployeeID: localStorageService.get("userProfileData").EmployeeId
                                    },
                                    dataType: "json",
                                    success: function (result) {
                                        $scope.o.RecMin = result[0].DispositionMinAmt;
                                        $scope.o.RecMax = result[0].DispositionMaxAmt;
                                        $scope.dispo = result[0].DispositionTypeCd;
                                        options.success(result);

                                        $scope.DispositionDataSource = {
                                            transport: {
                                                read: function (options) {
                                                    $.ajax({
                                                        url: getDispositionCodesAPI,
                                                        data: {
                                                            iEnvId: localStorageService.get("userProfileData").EnvId,
                                                            strType: 'R'
                                                        },
                                                        dataType: "json",
                                                        async: false,
                                                        success: function (result) {
                                                            $scope.dispositionCtrl = $("#DispositionComboBox").data("kendoComboBox");
                                                            options.success(result);
                                                            // $scope.resultDesp = result;
                                                            for (var i = 0; i < result.length; i++) {

                                                                if (result[i].Id == $scope.dispo) {
                                                                    $scope.ID = i;
                                                                }

                                                            }
                                                            if ($scope.dispo !== "undefined") {
                                                                $scope.dispositionCtrl.select($scope.ID);
                                                            }
                                                            else {
                                                                $scope.dispositionCtrl.select(0);
                                                            }

                                                        },
                                                        error: function (result) {
                                                            options.error(result);
                                                        }
                                                    });
                                                }
                                            }
                                        };


                                    },
                                    error: function (result) {
                                        options.error(result);
                                    }

                                });
                            }
                        }
                    };


                    //To download the ICA on pageload
                    if (inDocManInd === 'Y' && $scope.PageRequired) {
                        $scope.OpenDocument();
                    }

                    $scope.hideLoading = false;
                    $scope.$apply();

                }
            });
            $scope.$apply();
        }

    })

    

  


   

   

    $scope.getselectedtab = function (tabname) {
        selectedTab = tabname;
    }

    $scope.editorConfigOptions = { navigatable: false };
    $scope.editorConfigOptions.activate = function (e) {
        if (!$scope.flagEditorsRefreshed) {
            $scope.flagEditorsRefreshed = true;
            $("[data-role='editor']").each(function () {
                $(this).getKendoEditor().refresh();
            });
        }
    };

    $scope.editorConfigOptions.select = function (e) {
        if ($scope.flagInvalidRec)
            e.preventDefault();
    };

    $scope.configOptions = {
        navigatable: false,
        change: function (e) {
            $scope.tabsBodyData = [];
            var tabstrip = $("#tabstrip").data("kendoTabStrip");
            if (selectedTab === $scope.Labels.TabName2) {
                var tabInfo = localStorageService.get("iCARRptView");
                if (tabInfo != null) {
                    for (var i = 0; i < tabInfo.EditorView.TabDetails.length; i++) {
                        var editorVal = i + 1;
                        if (tabInfo.EditorView.TabDetails[i].Content !== null) {
                            $scope.tabsBodyData[tabInfo.EditorView.TabDetails[i].SeqNo] = tabInfo.EditorView.TabDetails[i].Content.Data.replace(/[^(\x20-\x7F)]*/g, '');
                        }
                    }

                    $scope.recommndShow = false;
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                    $("#editortabstrip").kendoTabStrip($scope.editorConfigOptions).data("kendoTabStrip").select(0);
                    tabSeqNo = $scope.tabs[0].id;
                    tabDetailId = $scope.tabs[0].detailId;
                    tabTitle = $scope.tabs[0].title;
                    $("#btnSubmit").hide();
                    $("#btnNewVersion").hide();
                    $("#btnPrint").hide();
                    $("#btnSave").show();
                    $("#btnSaveDocument").hide();
                    $("#btnSaveNSubmitDocument").hide();
                    $("#btnOpenDocument").hide();
                    $scope.editorConfigOptions.activate();
                }
            }
            else if (selectedTab === $scope.Labels.TabName1) {
                var tabInfo = localStorageService.get("iCARRptView");
                if (tabInfo != null) {
                    if (!$scope.changeMainview)
                        $("#tabstrip").data("kendoTabStrip").contentElements[0].innerHTML = tabInfo.MainView.Data.replace(/[^(\x20-\x7F)]*/g, '');
                    else
                        $("#tabstrip").data("kendoTabStrip").contentElements[0].innerHTML = $sce.trustAsHtml("<p align='center'><b>This document has been uploaded to Document Management. </br> Please Click on the Open Document button to view </b> </p>");
                    if (MatterStatus != "Closed") {
                        $("#btnSubmit").show();
                        $("#btnNewVersion").show();
                    }
                    $("#btnPrint").show();
                    if (!$scope.changeMainview) {
                        $("#btnSubmit").attr("disabled", false);
                        $('#btnSubmit').css('opacity', '1');
                        $("#btnOpenDocument").hide();
                    }
                    else {
                        $("#btnSubmit").attr("disabled", true);
                        $('#btnSubmit').css('opacity', '.5');
                        $("#btnOpenDocument").show();
                    }
                    $scope.changeMainview = false;
                    $("#btnNewVersion").attr("disabled", true);
                    $('#btnNewVersion').css('opacity', '.5');
                    $("#btnPrint").attr("disabled", false);
                    $('#btnPrint').css('opacity', '1');
                    $("#btnSave").hide();
                    $("#btnSaveDocument").hide();
                    $("#btnSaveNSubmitDocument").hide();

                }
            }
            
            else if (selectedTab === $scope.Labels.TabName3) {
                $("#btnSaveDocument").show();
                if (MatterStatus != "Closed") {
                    $("#btnSaveNSubmitDocument").show();
                }
                $("#btnOpenDocument").show();
                $("#btnSave").hide();
                $("#btnSubmit").hide();
                $("#btnNewVersion").hide();
                $("#btnPrint").hide();
            }
        }
    }

    $scope.recommndShow = false;
    $scope.onClickTab = function (tab) {
        $scope.SaveChanges();
        if (!$scope.flagInvalidRec) {
            $scope.flagInvalidRec = false;
            $scope.recommndShow = false;
            tabSeqNo = tab.id;
            tabDetailId = tab.detailId;
            tabTitle = tab.title;
            if (tabTitle === "Recommendations") {
                $scope.recommndShow = true;
                $("#recommend").attr('style', 'height: auto; overflow: hidden; opacity: 1; display: block;');
            }
        }
    }


    $scope.ChangeStatus = function () {
        if ($("#btnStatus")[0].innerText === $scope.Labels.DPending) {
            $("#btnStatus").text($scope.Labels.Consult);
            $("#btnStatus").css({ "background-color": "#ffe6b3", "color": "black" });
        }
        else if ($("#btnStatus")[0].innerText === $scope.Labels.Consult) {
            $("#btnStatus").text($scope.Labels.Agree);
            $("#btnStatus").css("background-color", "#00cc00");
        }
        else if ($("#btnStatus")[0].innerText === $scope.Labels.Agree) {
            $("#btnStatus").text($scope.Labels.Consult);
            $("#btnStatus").css({ "background-color": "#ffe6b3", "color": "black" });
        }

    }
    $scope.StatusMouseover = function () {
        $("#btnStatus").addClass("StatusMouseOver");
    }
    $scope.StatusMouseLeave = function () {
        $("#btnStatus").removeClass("StatusMouseOver");
    }


    $scope.SaveChanges = function () {
        var editor = $("#" + tabSeqNo).data("kendoEditor");
        var editortext = editor.body.innerHTML;

        $scope.hideLoading = true;
        $.ajax({
            url: updateReportDocDetail,
            dataType: "json",
            type: "POST",
            contentType: "application/json",
            data: JSON.stringify({
                iEnvId: localStorageService.get("userProfileData").EnvId,
                iDetailId: tabDetailId,
                iEmpId: localStorageService.get("userProfileData").EmployeeId,
                sDetailData: editortext.replace(/[^(\x20-\x7F)]*/g, '')
            }),
            success: function () {
                GetMatterReportInfo('LP', latestDocId);
                $scope.hideLoading = false;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }

            }
        });

        if (tabTitle === "Recommendations" && Validation()) {

            $scope.UpdateSpecialKey();
            $scope.SaveDispositionsData();
            $scope.SaveOutcomeAssess();
            $scope.GetHeaderProc();


        }
    }

    $scope.NewVersion = function () {
        bootbox.dialog({
            message: $scope.Labels.Question,
            title: $scope.Labels.QuestionTitle,
            buttons: {
                Yes: {
                    label: $scope.Labels.ConfirmSuccess,
                    callback: function () {
                        var newDocId = GetReportNewDocversion(latestDocId, docVersionNo);
                        latestDocId = newDocId;
                        docVersionNo = docVersionNo + 1;
                        GetMatterReportInfo('LP', latestDocId);
                        var tabInfo = localStorageService.get("iCARRptView");
                        for (var i = 0; i < $scope.tabs.length; i++) {
                            $scope.tabs[i].detailId = tabInfo.EditorView.TabDetails[i].Content.DetailId;
                        }
                        var tabstrip = $("#tabstrip").data("kendoTabStrip");
                        var items = tabstrip.items();
                        tabstrip.enable(items['1']);
                        tabstrip.enable(items['2']);
                        tabstrip.select(1);
                        if (excludeUploadICARInd != "" && excludeUploadICARInd == "Y") {
                            tabstrip.disable(items['2']);
                        }
                        $("#btnNewVersion").attr("disabled", true);
                        $('#btnNewVersion').css('opacity', '.5');
                        $("#status").text($scope.Labels.BeginPrepared);
                        $("#btnStatus").text($scope.Labels.Pending);
                        selectedTab = $scope.Labels.TabName2;
                    }
                },
                No: {
                    label: $scope.Labels.ConfirmCancel
                }
            }
        });
    }

    $scope.SubmitDoc = function (tab) {
        localStorageService.add('saveflag', 'Y');
        var showDialog = true;
        if (localStorageService.get("userProfileData").CompanyTypeCode === 'D') {
            if ($("#btnStatus")[0].innerText === $scope.Labels.Consult) {
                reviewedStatus = "C";
            }
            else if ($("#btnStatus")[0].innerText === $scope.Labels.Agree)
            { reviewedStatus = "A"; }

            if ($("#btnStatus")[0].innerText === $scope.Labels.DPending) {
                showDialog = false;
                //bootbox.dialog({
                //    message: $scope.Labels.SubmitMsg,
                //    title: $scope.Labels.Warning,
                //    buttons: {
                //        Yes: {
                //            label: "OK"
                //        }
                //    }
                //});
                showLssNotification('', $scope.Labels.SubmitMsg, 'warning');
            }
        }

        if (showDialog) {
            bootbox.dialog({
                message: $scope.Labels.Confirm,
                title: $scope.Labels.ConfirmTitle,
                buttons: {
                    Yes: {
                        label: $scope.Labels.ConfirmSuccess,
                        callback: function () {
                            //if (tab == 'DOCTAB')
                            //    $scope.SaveDocument(tab);
                          //  if ((tab == 'DOCTAB' && $scope.isICARsaved) || tab == undefined) {

                                var strMsg1 = $scope.Labels.msgStr1;
                                var strMsg2 = $scope.Labels.msgStr2;
                                var strMsg3 = $scope.Labels.msgStr3;
                                var strMsg4 = $scope.Labels.msgStr4;
                                SubmitDocumentICAR(latestDocId, docVersionNo, 'LP', reviewedStatus, 'ICAR Submitted successfully',
                                    localStorageService.get("_firmId"), localStorageService.get("EventTypeIdLive"),
                                    localStorageService.get("MatterName"), localStorageService.get("ClaimNumber"), strMsg1, strMsg2, strMsg3, strMsg4);//LSS-970
                                var tabstrip = $("#tabstrip").data("kendoTabStrip");
                                var items = tabstrip.items();
                                tabstrip.disable(items['1']);
                                tabstrip.disable(items['2']);
                                $scope.getselectedtab($scope.Labels.TabName1);
                                tabstrip.select(items['0']);
                                if (localStorageService.get("userProfileData").CompanyTypeCode === 'D') {
                                    if ($("#btnStatus")[0].innerText === "Consult") {
                                        $("#btnSubmit").hide();
                                        $("#status").text($scope.Labels.BeginPrepared);
                                        $("#btnStatus").attr("disabled", true);
                                        $('#btnStatus').css('opacity', '.5');
                                        $scope.mainviewinfo = "";
                                    }
                                    else if ($("#btnStatus")[0].innerText === "Agree") {
                                        $("#btnSubmit").hide();
                                        $("#status").text("Reviewed");
                                        $("#btnStatus").attr("disabled", true);
                                        $('#btnStatus').css('opacity', '.5');
                                    }
                                }
                                else {
                                    $("#btnNewVersion").attr("disabled", true);
                                    $('#btnNewVersion').css('opacity', '.5');
                                    $("#btnSubmit").attr("disabled", true);
                                    $('#btnSubmit').css('opacity', '.5');
                                    $("#btnStatus").text($scope.Labels.LFPending);
                                    $("#status").text($scope.Labels.UnderReview)
                                    $scope.changeMainview = true;
                                }
                        //    }

                            $scope.isICARsaved = false;
                        }
                    },
                    No: {
                        label: $scope.Labels.ConfirmCancel
                    }
                }
            });
        }


    }
    if (MatterStatus == "Closed")
    {
        $("#btnSubmit").hide();
        $("#btnNewVersion").hide();

   }

    $scope.SaveNSubmit = function () {
        if ($("li.k-file").length > 0 && Uploadstatus != 'Y')
            showLssNotification('', "File is not saved yet, please save the Document before submitting", 'warning');
        else
            $scope.SubmitDoc('DOCTAB');
    }

    $scope.Print = function () {
        var tabInfo = localStorageService.get("iCARRptView");
        if (tabInfo != null)
        { PrintDocument(tabInfo.MainView.Data.replace(/[^(\x20-\x7F)]*/g, '')); }
    }


    $scope.OpenDocument = function () {
        $http({
            method: 'GET',
            cache: false,
            url: "" + openICARDocument + "?iEnvId=" + localStorageService.get("userProfileData").EnvId + "&docID=" + latestDocId + "&iMatId=" + localStorageService.get("_matterId") + "&sDocTypeCode=" + 'LP' + "",
            responseType: 'arraybuffer',
            headers: {
                'Content-Type': 'application/json; charset=utf-8'
            }
        }).success(function (data, status, headers) {
            var octetStreamMime = 'application/octet-stream';
            var success = false;
            // Get the headers
            headers = headers();
            var info = headers['content-type'].split("|");
            info[0].replace(/^^/g, ' ');
            var filename = info[0] || 'download.bin';
            var contentType = info[1] || octetStreamMime;

            try {
                console.log(filename);
                // Try using msSaveBlob if supported
                console.log("Trying saveBlob method ...");
                var blob = new Blob([data], { type: contentType });
                if (navigator.msSaveBlob)
                    navigator.msSaveBlob(blob, filename);
                else {
                    // Try using other saveBlob implementations, if available
                    var saveBlob = navigator.webkitSaveBlob || navigator.mozSaveBlob || navigator.saveBlob;
                    if (saveBlob === undefined) throw "Not supported";
                    saveBlob(blob, filename);
                }
                console.log("saveBlob succeeded");
                success = true;
            } catch (ex) {
                console.log("saveBlob method failed with the following exception:");
                console.log(ex);
            }

            if (!success) {
                // Get the blob url creator
                var urlCreator = window.URL || window.webkitURL || window.mozURL || window.msURL;
                if (urlCreator) {
                    // Try to use a download link
                    var link = document.createElement('a');
                    if ('download' in link) {
                        try {
                            console.log("Trying download link method with simulated click ...");
                            var blob = new Blob([data], { type: contentType });
                            var url = urlCreator.createObjectURL(blob);
                            link.setAttribute('href', url);
                            link.setAttribute("download", filename);
                            var event = document.createEvent('MouseEvents');
                            event.initMouseEvent('click', true, true, window, 1, 0, 0, 0, 0, false, false, false, false, 0, null);
                            link.dispatchEvent(event);
                            console.log("Download link method with simulated click succeeded");
                            success = true;

                        } catch (ex) {
                            console.log("Download link method with simulated click failed with the following exception:");
                            console.log(ex);
                        }
                    }

                    if (!success) {
                        try {
                            console.log("Trying download link method with window.location ...");
                            var blob = new Blob([data], { type: octetStreamMime });
                            var url = urlCreator.createObjectURL(blob);
                            window.location = url;
                            console.log("Download link method with window.location succeeded");
                            success = true;
                        } catch (ex) {
                            console.log("Download link method with window.location failed with the following exception:");
                            console.log(ex);
                        }
                    }

                }
            }

            if (!success) {
                console.log("No methods worked for saving the arraybuffer, using last resort window.open");
                window.open(httpPath, '_blank', '');
            }

        }).error(function (data, status) {
            //bootbox.dialog({
            //    message: "No documents saved to open.",
            //    title: "",
            //    buttons: {
            //        Yes: {
            //            label: "OK"
            //        }
            //    }
            //});

            showLssNotification('', " No documents saved to open.", 'warning');
        });
    }

    $scope.GetDocEditStatus = function () {
        var DocEditStatus = $.ajax({
            url: getDocEditStatusAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                docID: latestDocId,
                iMatId: localStorageService.get("_matterId"),
                sDocTypeCode: "LP",
            },
            dataType: "json",
            async: false,
        }).responseText.replace(/['"]+/g, '');

        return DocEditStatus;
    }

    $scope.AddNotes = function () {
        var _url = returnAppUrl(true) + "/Views/Matter/Matter/Notes.html?POPUP=true";
        var params = { "popupIndicator": "POPUP" }
        commonLssService.setPopupParameters(params);
        commonLssService.showInModalWindow($("#addNotesDialog"), $scope.addNotesDialog, $scope.Labels.lblAddNotes, _url, $(window).width() - 500 + "px", $(window).height() - 100 + "px", null, null);

        $("#addNotesDialog").data("kendoWindow").bind("close", function (e) {

            //if ($("#addNotesDialog") !== undefined && $("#addNotesDialog").data("kendoWindow")) {
            //    var dialogInvoiceSort = $("#addNotesDialog").data("kendoWindow");
            //    dialogInvoiceSort.destroy();
            //    $("<div id='addNotesDialog'></div>").insertAfter("#caseAsstReportDiv");
            //}
        });
    };

    function docIndFromDocHistory() {
        var matterId = localStorageService.get("_matterId");
        $.ajax({
            url: docIndicatorFromDocHistory,
            type: "POST",
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                docID: latestDocId,
                iMatId: matterId,
                versionNum: docVersionNo,
                sDocTypeCode: 'LP'
            },
            dataType: "json",
            async: false,
            success: function (result) {
                inDocManInd = result;
            }

        });
    }

    //$(".vwpanel-close").click(function () {
    //    var currentPageTemplate = $route.current.templateUrl;
    //    $templateCache.remove(currentPageTemplate);
    //    $route.reload();

    //});


    //********************************************************************





    $scope.DispositionDataBound = function (e) {
        if (this.select() === -1) {
            this.select($scope.ID)
            // this.select(0);
        }
    }



    //$scope.DispositionComboBoxOnChange = function (e) {
    //    var Disposition = $("#DispositionComboBox").data("kendoComboBox");      
    //    $scope.selecteddepo = Disposition.value();
    //}



    $scope.ClaimantDataBound = function (e) {
        if (this.select() === -1) {
            this.select(0);
        }

    }

   

    $scope.SaveOutcomeAssess = function () {
        var faultpalintiff = $scope.o.faultText;
        var Defendants = $scope.o.DefendantsText;
        var prevailing = $scope.o.PrevailingText;
        var estMax = parseInt($scope.o.EstMax1);
        var estMin = parseInt($scope.o.EstMin1);
        var otherTxt = $scope.o.txt1;
        if (otherTxt == undefined) {
            otherTxt = " ";
        }

        $.ajax({
            url: UpdateEvalAPI,
            data: {
                intEnvID: localStorageService.get("userProfileData").EnvId,
                intEmployeeID: localStorageService.get("userProfileData").EmployeeId,
                FaultPliantiff: faultpalintiff,
                FaultOther: Defendants,
                OddsPrevail: prevailing,
                EstVerdictMin: estMin,
                EstverdictMax: estMax,
                evalId: $scope.eval,
                OtherFactor: otherTxt,
                EvalFctorAvg: $scope.EvalAvg,

            },
            dataType: "json",
            async: false,
            success: function (result) {
            },
            error: function (result) {

            }


        });
    };


    $scope.GetHeaderProc = function () {
        $.ajax({
            url: GetDocumentHeaderProcAPI,

            data: {
                intEnvID: localStorageService.get("userProfileData").EnvId,
                intEmployeeID: localStorageService.get("userProfileData").EmployeeId,
                intDocID: latestDocId,
                intSeqNbr: tabSeqNo,

            },
            dataType: "json",
            async: false,
            success: function (result) {

            },
            error: function (result) {

            }
        });

    }





    //$("#RecommendRange").kendoNumericTextBox({
    //    format: "c",
    //    decimals: 3,

    //});

    //$("#RecommendRange2").kendoNumericTextBox({
    //    format: "c",
    //    decimals: 2,

    //});



    function Validation() {
        var DisMinAmt = parseInt($scope.o.RecMin);
        var DisMaxAmt = parseInt($scope.o.RecMax);
        var estMax = parseInt($scope.o.EstMax1);
        var estMin = parseInt($scope.o.EstMin1);
        var VenueTxt = $scope.o.VenueText
        var TjudgeTxt = $scope.o.TjudgeText
        var OcounsilTxt = $scope.o.OcounsilText
        var CounselTxt = $scope.o.CounselText
        var otherTxt = $scope.o.otherText
        var OdesctTxt = $scope.o.OdesctText
        if (DisMinAmt > DisMaxAmt) {
            //bootbox.dialog({
            //    message: "Disposition Minimum value can not be greater than Dispostion maximum value", title: "Info"
            //});
            showLssNotification('Info', "Disposition Minimum value can not be greater than Dispostion maximum value", 'error');
            $scope.flagInvalidRec = true;
            return false;
        }

        if (DisMinAmt > 1000000000000 || DisMaxAmt > 1000000000000) {
            //bootbox.dialog({
            //    message: "Please enter a valid dollar amount between 0 and 1,000,000,000,000 for the recommended disposition amounts", title: "Info"
            //});
            showLssNotification('Info', "Please enter a valid dollar amount between 0 and 1,000,000,000,000 for the recommended disposition amounts", 'error');
            $scope.flagInvalidRec = true;
            return false;
        }

        var count = 0;
        if (VenueTxt <= 5 && VenueTxt >= -5) {
            if (TjudgeTxt <= 5 && TjudgeTxt >= -5) {
                if (OcounsilTxt <= 5 && OcounsilTxt >= -5) {
                    if (CounselTxt <= 5 && CounselTxt >= -5) {
                        if (otherTxt <= 5 && otherTxt >= -5) {
                            if (OdesctTxt <= 5 && OdesctTxt >= -5)
                            { }
                            else
                                count = count + 1;
                        }
                        else
                            count = count + 1;
                    }
                    else
                        count = count + 1;
                }
                else
                    count = count + 1;
            }
            else
                count = count + 1;
        }
        else
            count = count + 1;


        if (count > 0) {
            //bootbox.dialog({
            //    message: "Special factor value must be between -5 and +5", title: "Info"
            //});
            showLssNotification('Info', "Special factor value must be between -5 and +5", 'error');
            $scope.flagInvalidRec = true;
            return false;
        }

        //if (!(VenueTxt < 5 || VenueTxt > -5) || !(TjudgeTxt < 5 || TjudgeTxt > -5) || !(OcounsilTxt < 5 || OcounsilTxt > -5) || !(CounselTxt < 5 || CounselTxt < -5) || !(otherTxt < 5 || otherTxt > -5) || !(OdesctTxt < 5 || OdesctTxt > -5)) {
        //    bootbox.dialog({
        //        message: "Special factor value must be between -5 and +5", title: "Info"
        //    });
        //    return false;
        //}
        if (estMin > estMax) {
            //bootbox.dialog({
            //    message: "Estimated Minimum value can not be greater than Estimated maximum value", title: "Info"
            //});
            showLssNotification('Info', "Estimated Minimum value can not be greater than Estimated maximum value", 'error');
            $scope.flagInvalidRec = true;
            return false;
        }
        $scope.flagInvalidRec = false;
        return true;
    };


    $scope.SaveDispositionsData = function () {
        var claimDispId = $('#ClaimantComboBox').data("kendoComboBox").value();
        $scope.selecteddepo = $("#DispositionComboBox").data("kendoComboBox").value();
        var DisTypeCd = $scope.selecteddepo;
        $.ajax({
            url: updateRecommendedDispAPI,
            data: {

                iEnvID: localStorageService.get("userProfileData").EnvId,
                iEmployeeID: localStorageService.get("userProfileData").EmployeeId,
                iDocId: latestDocId,
                iClaimDispId: claimDispId,
                iDisTypeCd: DisTypeCd,
                dDisMinAmt: parseInt($scope.o.RecMin),
                dDisMaxAmt: parseInt($scope.o.RecMax),
            },
            dataType: "json",
            async: false,
            success: function (result) {
            },
            error: function (result) {
            }


        });
    };





    $scope.UpdateSpecialKey = function () {
        $.ajax({

            url: UpdateEvalSpecialFactorsAPI,
            data: {

                intEnvID: localStorageService.get("userProfileData").EnvId,
                intEmployeeID: localStorageService.get("userProfileData").EmployeeId,
                evalfactorId1: $scope.o.evalfactorId1,
                factorValue1: $scope.o.VenueText,
                evalfactorId2: $scope.o.evalfactorId2,
                factorValue2: $scope.o.TjudgeText,
                evalfactorId3: $scope.o.evalfactorId3,
                factorValue3: $scope.o.OcounsilText,
                evalfactorId4: $scope.o.evalfactorId4,
                factorValue4: $scope.o.CounselText,
                evalfactorId5: $scope.o.evalfactorId5,
                factorValue5: $scope.o.otherText,
                evalfactorId6: $scope.o.evalfactorId6,
                factorValue6: $scope.o.OdesctText,

            },
            dataType: "json",
            async: false,
            success: function (result) {

            },
            error: function (result) {
            }
        });
    }



  
   
    $scope.$watch("(o.VenueText + o.TjudgeText + o.OcounsilText  + o.CounselText + o.otherText + o.OdesctText)/6", function (result) {
        //console.log('new result', result);
        $scope.o.r = result;
    });

    $scope.CancelClick = function () {
        $(".vwpanel").find(".vwpanel-close").trigger("click");
    }
}]);
