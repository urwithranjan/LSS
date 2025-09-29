
lssMvcApp.controllerProvider.register("NotificationFormatEditNewCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();

    commonLssService.setTitle("Notification Format");

    var Env = localStorageService.get("userProfileData").EnvId;
    var divId = localStorageService.get("userProfileData").CompanyId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var letterType = localStorageService.get("letterType");
    var divID;
    var lOBId;
    var OfcId;
    var profileData = localStorageService.get("userProfileData");
   // $scope.Labels = GetScreenLocalizationLabels("NotificationLetterFormat");
    $scope.Labels = commonLssService.getCurrentLabels();

    var FormatId; //Notification Letter FormatId data from the Other page
    var NoticeLetterInfo = '';
    $scope.headerLabel = commonLssService.getLetterFormatState().obj.Header;

    var addressCdData1 = [{ 'Address': 'D-Division', 'AddressCd': 'D' }, { 'Address': 'DO-Division Office', 'AddressCd': 'DO' }, { 'Address': 'F-Law Firm', 'AddressCd': 'F' }, { 'Address': 'FO-Law Firm Office', 'AddressCd': 'FO' }, { 'Address': 'EA-External Address', 'AddressCd': 'EA' }];
    var addressCdData2n3 = [{ 'Address': ' ', 'AddressCd': '' }, { 'Address': 'D-Division', 'AddressCd': 'D' }, { 'Address': 'DO-Division Office', 'AddressCd': 'DO' }, { 'Address': 'F-Law Firm', 'AddressCd': 'F' }, { 'Address': 'FO-Law Firm Office', 'AddressCd': 'FO' }, { 'Address': 'EA-External Address', 'AddressCd': 'EA' }];

    $scope.AddressCd1ComboBoxDataSource = new kendo.data.DataSource({
        type: "json",
        data: addressCdData1
    });

    $scope.AddressCd2n3ComboBoxDataSource = new kendo.data.DataSource({
        type: "json",
        data: addressCdData2n3
    });

    divID = parseInt(commonLssService.getLetterFormatState().obj.DivId);
    lOBId = commonLssService.getLetterFormatState().obj.LOBId;
    OfcId = parseInt(commonLssService.getLetterFormatState().obj.OfcId);

    $scope.SearchData = { divisionID: divID, divisonLOB: lOBId, divisonOffice: OfcId };

    if (commonLssService.getLetterFormatState().obj.Comment !== undefined) {

        $("#txtReplyDays").kendoNumericTextBox({
            format: "###",
            min: 0,
            max: 359,
            spinners: false
        });

        FormatId = localStorageService.get("SavedPageValue").FormatId;

        $scope.Address1Cd = localStorageService.get("SavedPageValue").Address1Cd;
        $scope.firstAddressCd = localStorageService.get("SavedPageValue").firstAddressCd;
        $scope.secondAddressCd = localStorageService.get("SavedPageValue").secondAddressCd;
        $scope.thirdAddressCd = localStorageService.get("SavedPageValue").thirdAddressCd;
        $scope.openingSalutation = localStorageService.get("SavedPageValue").openingSalutation;
        $scope.openingParagraph = localStorageService.get("SavedPageValue").openingParagraph;
        $scope.closingParagraph = localStorageService.get("SavedPageValue").closingParagraph;
        $scope.closingSalutation = localStorageService.get("SavedPageValue").closingSalutation;
        $scope.endingSalutation = localStorageService.get("SavedPageValue").endingSalutation;
        $scope.externalAddressId1 = (!isNaN(parseInt(localStorageService.get("SavedPageValue").externalAddressId1))) ? parseInt(localStorageService.get("SavedPageValue").externalAddressId1) : 0;
        $scope.externalAddressId2 = (!isNaN(parseInt(localStorageService.get("SavedPageValue").externalAddressId2))) ? parseInt(localStorageService.get("SavedPageValue").externalAddressId2) : 0;
        $scope.externalAddressId3 = (!isNaN(parseInt(localStorageService.get("SavedPageValue").externalAddressId3))) ? parseInt(localStorageService.get("SavedPageValue").externalAddressId3) : 0;
        $scope.emailTextEntry = localStorageService.get("SavedPageValue").emailTextEntry;
        $scope.toEmailAddress = localStorageService.get("SavedPageValue").toEmailAddress;
        $scope.ccEmailAddress = localStorageService.get("SavedPageValue").ccEmailAddress;
        $scope.lfResponseEmailAddress = localStorageService.get("SavedPageValue").lfResponseEmailAddress;
        $scope.lfAppealEmailAddress = localStorageService.get("SavedPageValue").lfAppealEmailAddress;
        $scope.replyDaysNbr = localStorageService.get("SavedPageValue").replyDaysNbr;

        var numerictextbox = $("#txtReplyDays").data("kendoNumericTextBox");
        numerictextbox.value($scope.replyDaysNbr);

        $scope.ExternalAddress1ComboBoxDisabled = localStorageService.get("SavedPageValue").ExternalAddress1ComboBoxDisabled;
        $scope.ExternalAddress2ComboBoxDisabled = localStorageService.get("SavedPageValue").ExternalAddress2ComboBoxDisabled;
        $scope.ExternalAddress3ComboBoxDisabled = localStorageService.get("SavedPageValue").ExternalAddress3ComboBoxDisabled;

        getNoticeLetterInfoById();

        $scope.dataExternalAddressDataSource = new kendo.data.DataSource({
            type: "json",
            data: NoticeLetterInfo.ExternalAddress
        });

        $('#AddressCd1ComboBox').bind('change', AddressCd1ComboBoxOnChange);
        $('#AddressCd2ComboBox').bind('change', AddressCd2ComboBoxOnChange);
        $('#AddressCd3ComboBox').bind('change', AddressCd3ComboBoxOnChange);

        if ($scope.firstAddressCd === "EA")
            $scope.ExternalAddress1ComboBoxDisabled = false;
        else
            $scope.ExternalAddress1ComboBoxDisabled = true;

        if ($scope.secondAddressCd === "EA")
            $scope.ExternalAddress2ComboBoxDisabled = false;
        else
            $scope.ExternalAddress2ComboBoxDisabled = true;

        if ($scope.thirdAddressCd === "EA")
            $scope.ExternalAddress3ComboBoxDisabled = false;
        else
            $scope.ExternalAddress3ComboBoxDisabled = true;


    }
    else {


        FormatId = commonLssService.getLetterFormatState().obj.InvoiceRecapFormatId
        $scope.Address1Cd = 'DO';
        $scope.firstAddressCd = "";
        $scope.secondAddressCd = "";
        $scope.thirdAddressCd = "";
        $scope.openingSalutation = "";
        $scope.openingParagraph = "";
        $scope.closingParagraph = "";
        $scope.closingSalutation = "";
        $scope.endingSalutation = "";
        $scope.externalAddressId1 = 0;
        $scope.externalAddressId2 = 0;
        $scope.externalAddressId3 = 0;
        $scope.emailTextEntry = "";
        $scope.toEmailAddress = "";
        $scope.ccEmailAddress = "";
        $scope.lfResponseEmailAddress = "";
        $scope.lfAppealEmailAddress = "";
        $scope.replyDaysNbr = 0;
        $scope.ExternalAddress1ComboBoxDisabled = true;
        $scope.ExternalAddress2ComboBoxDisabled = true;
        $scope.ExternalAddress3ComboBoxDisabled = true;
        onLoad();

    }



    if (commonLssService.getLetterFormatState().obj != undefined) {
        $scope.DivName = commonLssService.getLetterFormatState().obj.Division;
    }



    if (FormatId == 0)
        $scope.updatingText = 'N';
    else
        $scope.updatingText = 'Y';

    function onLoad() {
        getNoticeLetterInfoById();
        bindingControlwithData();
    }


    function getNoticeLetterInfoById() {
        $.ajax({
            url: getNoticeLetterInfoByIdAPI,
            data: {
                EnvId: profileData.EnvId,
                FormatId: FormatId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                NoticeLetterInfo = result;
            }
        });

    };

    function bindingControlwithData() {
        $("#txtReplyDays").kendoNumericTextBox({
            format: "###",
            min: 0,
            max: 359,
            spinners: false
        });
        if (angular.isDefined(NoticeLetterInfo.NotificationLetterFormat) == true) {
            $scope.firstAddressCd = NoticeLetterInfo.NotificationLetterFormat.firstAddressCd;
            $scope.secondAddressCd = NoticeLetterInfo.NotificationLetterFormat.secondAddressCd;
            $scope.thirdAddressCd = NoticeLetterInfo.NotificationLetterFormat.thirdAddressCd;
            $scope.openingSalutation = NoticeLetterInfo.NotificationLetterFormat.openingSalutation;
            $scope.openingParagraph = NoticeLetterInfo.NotificationLetterFormat.openingParagraph;
            $scope.closingParagraph = NoticeLetterInfo.NotificationLetterFormat.closingParagraph;
            $scope.closingSalutation = NoticeLetterInfo.NotificationLetterFormat.closingSalutation;
            $scope.endingSalutation = NoticeLetterInfo.NotificationLetterFormat.endingSalutation;
            $scope.externalAddressId1 = NoticeLetterInfo.NotificationLetterFormat.externalAddressId1;
            $scope.externalAddressId2 = NoticeLetterInfo.NotificationLetterFormat.externalAddressId2;
            $scope.externalAddressId3 = NoticeLetterInfo.NotificationLetterFormat.externalAddressId3;
            $scope.emailTextEntry = NoticeLetterInfo.NotificationLetterFormat.emailTextEntry;
            $scope.toEmailAddress = NoticeLetterInfo.NotificationLetterFormat.toEmailAddress;
            $scope.ccEmailAddress = NoticeLetterInfo.NotificationLetterFormat.ccEmailAddress;
            $scope.lfResponseEmailAddress = NoticeLetterInfo.NotificationLetterFormat.lfResponseEmailAddress;
            $scope.lfAppealEmailAddress = NoticeLetterInfo.NotificationLetterFormat.lfAppealEmailAddress;
            $scope.replyDaysNbr = NoticeLetterInfo.NotificationLetterFormat.replyDaysNbr;
            $scope.EmployeeTypeDropDown = NoticeLetterInfo.NotificationLetterFormat.appealEmailUserType;
        }
        var numerictextbox = $("#txtReplyDays").data("kendoNumericTextBox");
        numerictextbox.value($scope.replyDaysNbr);

        $scope.dataExternalAddressDataSource = new kendo.data.DataSource({
            type: "json",
            data: NoticeLetterInfo.ExternalAddress
        });


        $('#AddressCd1ComboBox').bind('change', AddressCd1ComboBoxOnChange);
        $('#AddressCd2ComboBox').bind('change', AddressCd2ComboBoxOnChange);
        $('#AddressCd3ComboBox').bind('change', AddressCd3ComboBoxOnChange);

        if ($scope.firstAddressCd === "EA")
            $scope.ExternalAddress1ComboBoxDisabled = false;
        else
            $scope.ExternalAddress1ComboBoxDisabled = true;

        if ($scope.secondAddressCd === "EA")
            $scope.ExternalAddress2ComboBoxDisabled = false;
        else
            $scope.ExternalAddress2ComboBoxDisabled = true;

        if ($scope.thirdAddressCd === "EA")
            $scope.ExternalAddress3ComboBoxDisabled = false;
        else
            $scope.ExternalAddress3ComboBoxDisabled = true;

    }

    $scope.AddressCd1ComboBoxDataBound = function () {
        var combobox = $("#AddressCd1ComboBox").data("kendoComboBox");

        combobox.select(function (dataItem) {
            return dataItem.AddressCd === $scope.firstAddressCd;
        });
    }

    $scope.AddressCd2ComboBoxDataBound = function () {
        var combobox = $("#AddressCd2ComboBox").data("kendoComboBox");

        combobox.select(function (dataItem) {
            return dataItem.AddressCd === $scope.secondAddressCd;
        });
    }

    $scope.AddressCd3ComboBoxDataBound = function () {
        var combobox = $("#AddressCd3ComboBox").data("kendoComboBox");

        combobox.select(function (dataItem) {
            return dataItem.AddressCd === $scope.thirdAddressCd;
        });
    }

    $scope.ExternalAddress1ComboBoxDataBound = function () {
        var combobox = $("#ExternalAddress1ComboBox").data("kendoComboBox");

        combobox.select(function (dataItem) {
            return dataItem.AddressId === $scope.externalAddressId1;
        });
    }

    $scope.ExternalAddress2ComboBoxDataBound = function () {
        var combobox = $("#ExternalAddress2ComboBox").data("kendoComboBox");

        combobox.select(function (dataItem) {
            return dataItem.AddressId === $scope.externalAddressId2;
        });

    }

    $scope.ExternalAddress3ComboBoxDataBound = function () {

        var combobox = $("#ExternalAddress3ComboBox").data("kendoComboBox");

        combobox.select(function (dataItem) {
            return dataItem.AddressId === $scope.externalAddressId3;
        });
    }

    function AddressCd1ComboBoxOnChange() {
        var addressCd = $('#AddressCd1ComboBox').data("kendoComboBox").value();
        if (addressCd === "EA")
            $scope.ExternalAddress1ComboBoxDisabled = false;
        else
            $scope.ExternalAddress1ComboBoxDisabled = true;

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    }

    function AddressCd2ComboBoxOnChange() {
        var addressCd = $('#AddressCd2ComboBox').data("kendoComboBox").value();

        if (addressCd === "EA")
            $scope.ExternalAddress2ComboBoxDisabled = false;
        else
            $scope.ExternalAddress2ComboBoxDisabled = true;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    }

    function AddressCd3ComboBoxOnChange() {
        var addressCd = $('#AddressCd3ComboBox').data("kendoComboBox").value();
        if (addressCd === "EA")
            $scope.ExternalAddress3ComboBoxDisabled = false;
        else
            $scope.ExternalAddress3ComboBoxDisabled = true;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    }

    $scope.Default = function () {
        $scope.firstAddressCd = "";
        $scope.secondAddressCd = "";
        $scope.thirdAddressCd = "";
        $scope.externalAddressId1 = 0;
        $scope.externalAddressId2 = 0;
        $scope.externalAddressId2 = 0;

        ($('#AddressCd1ComboBox').data("kendoComboBox")).select(0);
        ($('#AddressCd2ComboBox').data("kendoComboBox")).select(0);
        ($('#AddressCd3ComboBox').data("kendoComboBox")).select(0);
        ($('#ExternalAddress1ComboBox').data("kendoComboBox")).select(0);
        ($('#ExternalAddress2ComboBox').data("kendoComboBox")).select(0);
        ($('#ExternalAddress3ComboBox').data("kendoComboBox")).select(0);

        $scope.ExternalAddress1ComboBoxDisabled = true;
        $scope.ExternalAddress2ComboBoxDisabled = true;
        $scope.ExternalAddress3ComboBoxDisabled = true;

        $scope.openingSalutation = "Dear Counsel:";
        $scope.openingParagraph = "Kindly provide the information requested below. Your response to this inquiry must be received no later than <b>[reply_date]</b> or the billing issue outlined below will be waived.<BR><BR>In accordance with our business guidelines, a waiver will result in a full or partial write-off of the affected line item(s).";
        $scope.closingParagraph = "Kindly address your response to the undersigned. Please be sure to enclose a copy of this letter with your response in order to ensure proper credit. Your cooperation is greatly appreciated.";
        $scope.closingSalutation = "Very truly yours,";
        $scope.endingSalutation = "Bill Resolution Unit";
        $scope.emailTextEntry = "";
        $scope.toEmailAddress = "";
        $scope.ccEmailAddress = "";
        $scope.lfResponseEmailAddress = "";
        $scope.lfAppealEmailAddress = "";
        $scope.replyDaysNbr = 14;

        var numerictextbox = $("#txtReplyDays").data("kendoNumericTextBox");
        numerictextbox.value(14);
        $('#EmployeeTypeDropDown').data('kendoDropDownList').select(function (dataItem) {
            return dataItem.Type === 'Other';
        });
        $("#txtAppealEmail").show();

    }

    function validMultiEmailFormat(str) {
        var jsArray = str.split(",");
        var re = /^\w[-\.\w]+@\w+(\.\w+)+$/;
        for (var i = 0; i < jsArray.length; i++) {
            if (!(re.test(jsArray[i].trim()) || jsArray[i].trim() == ""))
                return false;
        }
        return true;
    }

    function validationCheck() {
        var strMessage = "";
        var returnValue = true;

        if ($scope.openingSalutation.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.NotificationLetterFormatOpenSalutationReq + "<br>"
            returnValue = false;
        }

        if ($scope.openingParagraph.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.NotificationLetterFormatOpenParghReq + "<br>"
            returnValue = false;
        }
        if ($scope.closingParagraph.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.NotificationLetterFormatClosingPargReq + "<br>"
            returnValue = false;
        }
        if ($scope.closingSalutation.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.NotificationLetterFormatClosingSalutionReq + "<br>"
            returnValue = false;
        }

        var numerictextbox = $("#txtReplyDays").data("kendoNumericTextBox");
        if (numerictextbox.value() > 359 || numerictextbox.value() === 0) {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.NotificationLetterFormatReplyDayMsg + "<br>"
            returnValue = false;
        }


        if (!validMultiEmailFormat($scope.toEmailAddress)) {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.NotificationLetterFormatEmailToMsg + "<br>"
            returnValue = false;
        }


        if (!validMultiEmailFormat($scope.lfResponseEmailAddress)) {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.NotificationLetterFormatResponseMsg + "<br>"
            returnValue = false;
        }

        if (!validMultiEmailFormat($scope.lfAppealEmailAddress)) {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.NotificationLetterFormatAppealMsg + "<br>";
            returnValue = false;
        }

        if (!validMultiEmailFormat($scope.ccEmailAddress)) {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.NotificationLetterFormatEmailCCMsg + "<br>";
            returnValue = false;
        }

        if (returnValue === false)
            bootbox.alert({ message: strMessage, title: "Alert" })

        return returnValue;
    }

    $scope.Save = function () {

        if (validationCheck()) {

            var divisionID = $scope.SearchData.divisionID;
            var divisonLOB = $scope.SearchData.divisonLOB;
            var divisionOffice = $scope.SearchData.divisonOffice

            $scope.firstAddressCd = $('#AddressCd1ComboBox').data("kendoComboBox").value();
            $scope.secondAddressCd = $('#AddressCd2ComboBox').data("kendoComboBox").value();
            $scope.thirdAddressCd = $('#AddressCd3ComboBox').data("kendoComboBox").value();
            $scope.externalAddressId1 = (!isNaN(parseInt($('#ExternalAddress1ComboBox').data("kendoComboBox").value()))) ? parseInt($('#ExternalAddress1ComboBox').data("kendoComboBox").value()) : 0;
            $scope.externalAddressId2 = (!isNaN(parseInt($('#ExternalAddress2ComboBox').data("kendoComboBox").value()))) ? parseInt($('#ExternalAddress2ComboBox').data("kendoComboBox").value()) : 0;
            $scope.externalAddressId3 = (!isNaN(parseInt($('#ExternalAddress3ComboBox').data("kendoComboBox").value()))) ? parseInt($('#ExternalAddress3ComboBox').data("kendoComboBox").value()) : 0;
            var numerictextbox = $("#txtReplyDays").data("kendoNumericTextBox");
            var employeeTypeDropDown = $("#EmployeeTypeDropDown").data("kendoDropDownList").text();
            $scope.replyDaysNbr = numerictextbox.value();


            $.ajax({
                url: notificationLetterFormatSaveAPI,
                data: {
                    iEnvId: profileData.EnvId,
                    sFstAddrCd: $scope.firstAddressCd,
                    sSndAddrCd: $scope.secondAddressCd,
                    sTrdAddrCd: $scope.thirdAddressCd,
                    l1stExtAddrId: $scope.externalAddressId1,
                    l2ndExtAddrId: $scope.externalAddressId2,
                    l3rdExtAddrId: $scope.externalAddressId3,
                    sOpenSalu: $scope.openingSalutation,
                    sOpenPara: $scope.openingParagraph,
                    sClosingPara: $scope.closingParagraph,
                    sClosing: $scope.closingSalutation,
                    sDepartment: $scope.endingSalutation,
                    sEmail: $scope.emailTextEntry,
                    sEmailTo: $scope.toEmailAddress,
                    sEmailCc: $scope.ccEmailAddress,
                    sAppealEmail: $scope.lfAppealEmailAddress,
                    ReplayDays: $scope.replyDaysNbr,
                    sResponseEmail: $scope.lfResponseEmailAddress,
                    sEmployeeID: profileData.EmployeeId,
                    DivisionId: divisionID,
                    divLob: divisonLOB,
                    invNLetterFormatId: FormatId,
                    updatingText: $scope.updatingText,
                    divOfficeId: divisionOffice,
                    sAPPEALEMAILUSERTYPE: employeeTypeDropDown
                },
                async: false,
                success: function (xhr, status) {
                    //JIRA: Making changes as per 'Mayank and Diane' to return to the previous page after data has been saved. 
                    //This will remove the backward compatibility of the LSS versions as we provide the option in previous versions to remain on same page

                    //bootbox.dialog({
                    //    message: $scope.Labels.NotificationLetterFormatSaveMsg, title: "Success"
                    //});
                    showLssNotification('', $scope.Labels.NotificationLetterFormatSaveMsg, 'success');
                    $scope.Cancel();

                }
                , error: function () {
                    //bootbox.dialog({ message: $scope.Labels.ClaimSplitSaveError, title: "Info" });
                }
            });
        }
    }

    $scope.Comment = function () {
        $scope.SavePageValue = [];
        $scope.SavePageValue =
          {
              divisionID: $scope.SearchData.divisionID,
              lOBId: $scope.SearchData.divisonLOB,
              Address1Cd: $scope.Address1Cd,
              firstAddressCd: $scope.firstAddressCd,
              secondAddressCd: $scope.secondAddressCd,
              thirdAddressCd: $scope.thirdAddressCd,
              openingSalutation: $scope.openingSalutation,
              openingParagraph: $scope.openingParagraph,
              closingParagraph: $scope.closingParagraph,
              closingSalutation: $scope.closingSalutation,
              endingSalutation: $scope.endingSalutation,
              externalAddressId1: $scope.externalAddressId1,
              externalAddressId2: $scope.externalAddressId2,
              externalAddressId2: $scope.externalAddressId3,
              emailTextEntry: $scope.emailTextEntry,
              toEmailAddress: $scope.toEmailAddress,
              ccEmailAddress: $scope.ccEmailAddress,
              lfResponseEmailAddress: $scope.lfResponseEmailAddress,
              lfAppealEmailAddress: $scope.lfAppealEmailAddress,
              replyDaysNbr: $scope.replyDaysNbr,
              ExternalAddress1ComboBoxDisabled: $scope.ExternalAddress1ComboBoxDisabled,
              ExternalAddress2ComboBoxDisabled: $scope.ExternalAddress2ComboBoxDisabled,
              ExternalAddress3ComboBoxDisabled: $scope.ExternalAddress3ComboBoxDisabled,
              FormatId: FormatId,
              divOfficeId: $scope.SearchData.divisonOffice
          };


        localStorageService.add("SavedPageValue", JSON.stringify($scope.SavePageValue));

        var Letterobj = {
            Division: 0,
            LOBId: $scope.SearchData.divisonLOB,
            DivLobFormatId: 0,
            InvoiceRecapFormatId: 0,
            LOB: '',
            DivId: $scope.SearchData.divisionID,
            Comment: "Y",
            Header: $scope.headerLabel
        }

        commonLssService.LetterPanelId = 'NotificationComment';
        commonLssService.setLetterFormatState({ obj: Letterobj });
    }

    $scope.Cancel = function () {
        commonLssService.LetterPanelId = 'CommonLetterFormat';
        commonLssService.setLetterFormatState({});
        $("#footer").show();
    }

    $("#txtAppealEmail").hide();
    $scope.EmployeeTypes = [
                        { "Id": 1, "Type": "Claim Rep" },
                        { "Id": 2, "Type": "Claim Manager" },
                        { "Id": 3, "Type": "Claim Supervisor" },
                        { "Id": 4, "Type": "Assigned Auditor" },
                        { "Id": 5, "Type": "Other" }

    ];   

    $scope.EmployeeTypeDropDownChange = function () {
        var employeeTypeDropDown = $("#EmployeeTypeDropDown").data("kendoDropDownList").value();
        if (employeeTypeDropDown == 5) {
            $("#txtAppealEmail").show();
        }
        else {
            $("#txtAppealEmail").hide();
        }
    }
    $("#EmployeeTypeDropDown").kendoDropDownList({
        dataTextField: "Type",
        dataValueField: "Id",
        change: $scope.EmployeeTypeDropDownChange,
        dataSource: {
            transport: {
                read: function (options) {
                    options.success($scope.EmployeeTypes);
                    $('#EmployeeTypeDropDown').data('kendoDropDownList').select(function (dataItem) {
                        return dataItem.Type === $scope.EmployeeTypeDropDown;
                    });
                    if ($scope.EmployeeTypeDropDown == 'Other') {
                        $("#txtAppealEmail").show();
                    }
                }
            }
        }
    })
}]);